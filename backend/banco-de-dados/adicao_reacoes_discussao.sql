-- Execute este complemento uma única vez no banco BDASUPERTEAM.
-- Ele permite uma reação de curtir ou não curtir por membro e publicação.

CREATE TABLE reacao_discussao (
    id_discussao INT NOT NULL,
    id_usuario INT NOT NULL,
    tipo_reacao ENUM('LIKE', 'DISLIKE') NOT NULL,
    data_reacao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id_discussao, id_usuario),
    KEY idx_reacao_discussao_tipo (id_discussao, tipo_reacao),
    CONSTRAINT fk_reacao_discussao_publicacao
        FOREIGN KEY (id_discussao) REFERENCES discussao_forum(id_discussao)
        ON DELETE CASCADE,
    CONSTRAINT fk_reacao_discussao_usuario
        FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
        ON DELETE CASCADE
) ENGINE=InnoDB;
