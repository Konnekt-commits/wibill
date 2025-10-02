USE wibill;

-- =========================
-- Token management
-- =========================
CREATE TABLE token (
                      id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                      id_user          BIGINT UNSIGNED NOT NULL,
                      revoked_at    TIMESTAMP  NULL ,
                      expires_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                      created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                      updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                      CONSTRAINT fk_token_user FOREIGN KEY (id_user) REFERENCES users(id)
) ENGINE=InnoDB;
