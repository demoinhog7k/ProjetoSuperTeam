-- Execute este complemento uma única vez após o esquema BDASUPERTEAM.
-- Ele habilita avisos privados sobre o resultado da análise de denúncias.

CREATE TABLE notificacao_denuncia (
    id_notificacao_denuncia INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_denuncia INT NOT NULL,
    mensagem TEXT NOT NULL,
    data_criacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_leitura DATETIME NULL,
    UNIQUE KEY uq_notificacao_denuncia_usuario (id_denuncia, id_usuario),
    KEY idx_notificacao_denuncia_usuario_leitura (id_usuario, data_leitura, data_criacao),
    CONSTRAINT fk_notificacao_denuncia_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE,
    CONSTRAINT fk_notificacao_denuncia_denuncia
        FOREIGN KEY (id_denuncia) REFERENCES denuncia(id_denuncia)
        ON DELETE CASCADE
) ENGINE=InnoDB;
