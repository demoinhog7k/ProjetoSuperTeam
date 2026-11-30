-- Execute este complemento uma única vez no banco BDASUPERTEAM.
-- Ele preserva os dados existentes e não recria as migrations do projeto.

ALTER TABLE palestra_evento
    MODIFY capacidade_maxima INT NULL,
    ADD COLUMN requer_aprovacao TINYINT(1) NOT NULL DEFAULT 0 AFTER modalidade;

UPDATE palestra_evento
SET capacidade_maxima = NULL;

ALTER TABLE inscricao_evento
    MODIFY status ENUM('PENDENTE', 'CONFIRMADA', 'RECUSADA', 'LISTA_ESPERA', 'CANCELADA')
        NOT NULL DEFAULT 'CONFIRMADA';

ALTER TABLE conversa
    ADD COLUMN status_solicitacao ENUM('PENDENTE', 'ACEITA', 'RECUSADA')
        NOT NULL DEFAULT 'ACEITA',
    ADD COLUMN id_solicitante INT NULL,
    ADD COLUMN id_destinatario INT NULL,
    ADD COLUMN data_solicitacao DATETIME NULL,
    ADD COLUMN data_resposta DATETIME NULL,
    ADD CONSTRAINT fk_conversa_solicitante
        FOREIGN KEY (id_solicitante) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE,
    ADD CONSTRAINT fk_conversa_destinatario
        FOREIGN KEY (id_destinatario) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE;

CREATE TABLE notificacao_conversa (
    id_notificacao_conversa INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_conversa INT NOT NULL,
    id_respondente INT NOT NULL,
    decisao ENUM('ACEITA', 'RECUSADA') NOT NULL,
    data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_leitura DATETIME NULL,
    KEY idx_notificacao_conversa_usuario_leitura (id_usuario, data_leitura, data_criacao),
    CONSTRAINT fk_notificacao_conversa_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE,
    CONSTRAINT fk_notificacao_conversa_respondente
        FOREIGN KEY (id_respondente) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE,
    CONSTRAINT fk_notificacao_conversa_conversa
        FOREIGN KEY (id_conversa) REFERENCES conversa(id_conversa)
        ON DELETE CASCADE
) ENGINE=InnoDB;
