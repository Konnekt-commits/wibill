-- =========================================================
-- WiBill - Schéma MySQL 8 (InnoDB, utf8mb4)
-- =========================================================
CREATE DATABASE IF NOT EXISTS wibill
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE wibill;

-- =========================
-- Organisations & Utilisateurs
-- =========================
CREATE TABLE orgs (
                      id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                      name          VARCHAR(120) NOT NULL,
                      legal_name    VARCHAR(160) NULL,
                      email         VARCHAR(160) NULL,
                      phone         VARCHAR(40)  NULL,
                      tax_id        VARCHAR(64)  NULL,        -- SIREN/SIRET, etc.
                      vat_number    VARCHAR(64)  NULL,        -- FRxx...
                      addr_line1    VARCHAR(160) NULL,
                      addr_line2    VARCHAR(160) NULL,
                      postal_code   VARCHAR(32)  NULL,
                      city          VARCHAR(120) NULL,
                      country_code  CHAR(2)      NOT NULL DEFAULT 'FR',
                      iban          VARCHAR(64)  NULL,
                      bic           VARCHAR(32)  NULL,
                      default_currency CHAR(3)   NOT NULL DEFAULT 'EUR',
                      created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                      updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE users (
                       id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                       org_id        BIGINT UNSIGNED NOT NULL,
                       full_name     VARCHAR(120) NOT NULL,
                       email         VARCHAR(160) NOT NULL,
                       role          ENUM('OWNER','ADMIN','BILLING','READONLY') NOT NULL DEFAULT 'BILLING',
                       is_active     TINYINT(1) NOT NULL DEFAULT 1,
                       password_hash VARCHAR(255) NULL, -- si auth locale, sinon NULL
                       created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                       updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                       UNIQUE KEY uq_users_org_email (org_id, email),
                       CONSTRAINT fk_users_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================
-- Référentiels: Unités, Taxes, Modes de paiement
-- =========================
CREATE TABLE units (
                       id        BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                       org_id    BIGINT UNSIGNED NULL,            -- NULL = global
                       code      VARCHAR(32)  NOT NULL,           -- 'piece','heure','jour'...
                       label     VARCHAR(64)  NOT NULL,           -- libellé affiché
                       decimals  TINYINT UNSIGNED NOT NULL DEFAULT 2, -- nb décimales qty
                       is_active TINYINT(1) NOT NULL DEFAULT 1,
                       UNIQUE KEY uq_units (org_id, code),
                       CONSTRAINT fk_units_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE tax_rates (
                           id           BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                           org_id       BIGINT UNSIGNED NULL,          -- NULL = global (ex: TVA FR 0, 5.5, 10, 20)
                           name         VARCHAR(64) NOT NULL,          -- "TVA 20%"
                           rate_percent DECIMAL(5,2) NOT NULL,         -- 0.00 .. 99.99
                           is_default   TINYINT(1) NOT NULL DEFAULT 0,
                           is_active    TINYINT(1) NOT NULL DEFAULT 1,
                           UNIQUE KEY uq_tax_rates (org_id, name, rate_percent),
                           CONSTRAINT fk_tax_rates_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE payment_methods (
                                 id        BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                                 org_id    BIGINT UNSIGNED NULL,     -- NULL = global
                                 code      VARCHAR(32)  NOT NULL,    -- 'MANUAL','SUMUP','QONTO','VIREMENT','CB'
                                 label     VARCHAR(64)  NOT NULL,
                                 is_active TINYINT(1)   NOT NULL DEFAULT 1,
                                 UNIQUE KEY uq_pm (org_id, code),
                                 CONSTRAINT fk_pm_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================
-- Clients & Produits
-- =========================
CREATE TABLE customers (
                           id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                           org_id        BIGINT UNSIGNED NOT NULL,
                           name          VARCHAR(160) NOT NULL,
                           email         VARCHAR(160) NULL,
                           phone         VARCHAR(40)  NULL,
                           addr_line1    VARCHAR(160) NULL,
                           addr_line2    VARCHAR(160) NULL,
                           postal_code   VARCHAR(32)  NULL,
                           city          VARCHAR(120) NULL,
                           country_code  CHAR(2)      NOT NULL DEFAULT 'FR',
                           vat_number    VARCHAR(64)  NULL,
                           notes         TEXT NULL,
                           is_active     TINYINT(1) NOT NULL DEFAULT 1,
                           created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                           updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                           UNIQUE KEY uq_customers_org_name (org_id, name),
                           KEY idx_customers_org_email (org_id, email),
                           CONSTRAINT fk_customers_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE products (
                          id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                          org_id        BIGINT UNSIGNED NOT NULL,
                          name          VARCHAR(160) NOT NULL,
                          description   TEXT NULL,
                          unit_id       BIGINT UNSIGNED NULL,
                          net_unit_price DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                          default_tax_rate_id BIGINT UNSIGNED NULL,
                          is_active     TINYINT(1) NOT NULL DEFAULT 1,
                          created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                          updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                          UNIQUE KEY uq_products_org_name (org_id, name),
                          KEY idx_products_org_active (org_id, is_active),
                          CONSTRAINT fk_products_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE,
                          CONSTRAINT fk_products_unit FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE SET NULL,
                          CONSTRAINT fk_products_tax FOREIGN KEY (default_tax_rate_id) REFERENCES tax_rates(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =========================
-- Numérotation
-- =========================
CREATE TABLE number_sequences (
                                  id          BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                                  org_id      BIGINT UNSIGNED NOT NULL,
                                  doc_type    ENUM('INVOICE','QUOTE','CREDIT_NOTE','DELIVERY_NOTE','RECURRING') NOT NULL,
                                  prefix      VARCHAR(16) NOT NULL DEFAULT '',
                                  suffix      VARCHAR(16) NOT NULL DEFAULT '',
                                  padding     TINYINT UNSIGNED NOT NULL DEFAULT 5,   -- ex: 00001
                                  next_value  BIGINT UNSIGNED NOT NULL DEFAULT 1,
                                  reset_policy ENUM('NEVER','YEAR','MONTH') NOT NULL DEFAULT 'YEAR',
                                  last_reset  DATE NULL,
                                  UNIQUE KEY uq_seq (org_id, doc_type),
                                  CONSTRAINT fk_seq_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================
-- Documents & Lignes
-- =========================
CREATE TABLE documents (
                           id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                           org_id        BIGINT UNSIGNED NOT NULL,
                           customer_id   BIGINT UNSIGNED NULL,
                           type          ENUM('INVOICE','QUOTE','CREDIT_NOTE','DELIVERY_NOTE','RECURRING') NOT NULL,
                           number        VARCHAR(32)  NOT NULL,  -- ex: FAC-2025-00001
                           sequence_id   BIGINT UNSIGNED NULL,   -- référence à number_sequences utilisé
                           issue_date    DATE NOT NULL,
                           due_date      DATE NULL,              -- pour devis/avoirs/BL => NULL
                           terms_days    INT  NULL,              -- ex. 8
                           currency      CHAR(3) NOT NULL DEFAULT 'EUR',
                           title         VARCHAR(160) NULL,
                           notes         TEXT NULL,

    -- totaux "snapshot"
                           subtotal      DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                           discount_type ENUM('NONE','AMOUNT','PERCENT') NOT NULL DEFAULT 'NONE',
                           discount_value DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                           tax_total     DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                           grand_total   DECIMAL(14,2) NOT NULL DEFAULT 0.00,

    -- statut
                           status        ENUM('DRAFT','ISSUED','SENT','PARTIALLY_PAID','PAID','CANCELLED') NOT NULL DEFAULT 'DRAFT',

    -- liens éventuels
                           reference_document_id BIGINT UNSIGNED NULL, -- ex: avoir lié à une facture

                           created_by    BIGINT UNSIGNED NULL,
                           created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                           updated_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

                           UNIQUE KEY uq_documents_org_type_number (org_id, type, number),
                           KEY idx_documents_org_type_status (org_id, type, status),
                           KEY idx_documents_org_customer (org_id, customer_id),
                           KEY idx_documents_dates (org_id, issue_date, due_date),

                           CONSTRAINT fk_documents_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE,
                           CONSTRAINT fk_documents_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
                           CONSTRAINT fk_documents_seq FOREIGN KEY (sequence_id) REFERENCES number_sequences(id) ON DELETE SET NULL,
                           CONSTRAINT fk_documents_created_by FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
                           CONSTRAINT fk_documents_refdoc FOREIGN KEY (reference_document_id) REFERENCES documents(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE document_items (
                                id              BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                                document_id     BIGINT UNSIGNED NOT NULL,
                                product_id      BIGINT UNSIGNED NULL,    -- optionnel (snapshot même si supprimé)
                                name            VARCHAR(160) NOT NULL,   -- snapshot
                                description     TEXT NULL,
                                unit_id         BIGINT UNSIGNED NULL,
                                quantity        DECIMAL(14,4) NOT NULL DEFAULT 1.0000,
                                unit_price      DECIMAL(14,2) NOT NULL DEFAULT 0.00,      -- HT
                                discount_type   ENUM('NONE','AMOUNT','PERCENT') NOT NULL DEFAULT 'NONE',
                                discount_value  DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                                tax_rate_id     BIGINT UNSIGNED NULL,    -- ref catalogue
                                tax_rate_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,  -- snapshot
                                line_total_excl DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                                line_tax        DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                                line_total_incl DECIMAL(14,2) NOT NULL DEFAULT 0.00,
                                position        INT NOT NULL DEFAULT 1,

                                KEY idx_docitems_doc (document_id),
                                KEY idx_docitems_doc_pos (document_id, position),
                                CONSTRAINT fk_docitems_doc FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
                                CONSTRAINT fk_docitems_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
                                CONSTRAINT fk_docitems_unit FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE SET NULL,
                                CONSTRAINT fk_docitems_tax FOREIGN KEY (tax_rate_id) REFERENCES tax_rates(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =========================
-- Paiements (pour factures)
-- =========================
CREATE TABLE payments (
                          id            BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                          org_id        BIGINT UNSIGNED NOT NULL,
                          document_id   BIGINT UNSIGNED NOT NULL, -- doit viser type=INVOICE
                          payment_date  DATE NOT NULL,
                          amount        DECIMAL(14,2) NOT NULL,
                          method_id     BIGINT UNSIGNED NULL,
                          provider      ENUM('MANUAL','SUMUP','QONTO','STRIPE','PAYPAL','OTHER') NOT NULL DEFAULT 'MANUAL',
                          provider_ref  VARCHAR(128) NULL,
                          status        ENUM('PENDING','COMPLETED','FAILED','REFUNDED') NOT NULL DEFAULT 'COMPLETED',
                          note          VARCHAR(255) NULL,
                          created_at    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                          KEY idx_payments_org_doc (org_id, document_id),
                          KEY idx_payments_date (org_id, payment_date),
                          CONSTRAINT fk_payments_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE,
                          CONSTRAINT fk_payments_doc FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
                          CONSTRAINT fk_payments_method FOREIGN KEY (method_id) REFERENCES payment_methods(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Vue utile: solde par facture
CREATE OR REPLACE VIEW v_invoice_balance AS
SELECT
    d.id            AS document_id,
    d.org_id,
    d.number,
    d.issue_date,
    d.grand_total,
    COALESCE(SUM(CASE WHEN p.status IN ('COMPLETED','REFUNDED') THEN
                          CASE WHEN p.status='REFUNDED' THEN -p.amount ELSE p.amount END
                      ELSE 0 END),0) AS paid_amount,
    (d.grand_total - COALESCE(SUM(CASE WHEN p.status IN ('COMPLETED','REFUNDED') THEN
                                           CASE WHEN p.status='REFUNDED' THEN -p.amount ELSE p.amount END
                                       ELSE 0 END),0)) AS balance
FROM documents d
         LEFT JOIN payments p ON p.document_id=d.id
WHERE d.type='INVOICE'
GROUP BY d.id;

-- =========================
-- Pièces jointes
-- =========================
CREATE TABLE attachments (
                             id           BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                             org_id       BIGINT UNSIGNED NOT NULL,
                             document_id  BIGINT UNSIGNED NULL,   -- pièces liées au document
                             file_name    VARCHAR(255) NOT NULL,
                             mime_type    VARCHAR(128) NULL,
                             storage_key  VARCHAR(255) NULL,      -- chemin/clé S3/GS/local
                             url          VARCHAR(1024) NULL,     -- URL publique si applicable
                             size_bytes   BIGINT UNSIGNED NULL,
                             uploaded_by  BIGINT UNSIGNED NULL,
                             uploaded_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                             KEY idx_att_org_doc (org_id, document_id),
                             CONSTRAINT fk_att_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE,
                             CONSTRAINT fk_att_doc FOREIGN KEY (document_id) REFERENCES documents(id) ON DELETE CASCADE,
                             CONSTRAINT fk_att_user FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- =========================
-- Récurrence (pour gabarit type=RECURRING)
-- =========================
CREATE TABLE recurring_schedules (
                                     id             BIGINT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
                                     org_id         BIGINT UNSIGNED NOT NULL,
                                     template_id    BIGINT UNSIGNED NOT NULL, -- documents.id avec type='RECURRING'
                                     frequency      ENUM('WEEKLY','MONTHLY','QUARTERLY','YEARLY') NOT NULL,
                                     interval_n     INT NOT NULL DEFAULT 1,    -- tous les n mois/semaines...
                                     day_of_month   TINYINT NULL,              -- 1..31 (si MONTHLY/...)
                                     by_weekday     ENUM('MO','TU','WE','TH','FR','SA','SU') NULL, -- si WEEKLY
                                     start_date     DATE NOT NULL,
                                     end_date       DATE NULL,
                                     next_run_at    DATETIME NULL,
                                     last_run_at    DATETIME NULL,
                                     is_active      TINYINT(1) NOT NULL DEFAULT 1,
                                     CONSTRAINT fk_rec_org FOREIGN KEY (org_id) REFERENCES orgs(id) ON DELETE CASCADE,
                                     CONSTRAINT fk_rec_doc FOREIGN KEY (template_id) REFERENCES documents(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- =========================
-- Données de base utiles
-- =========================
INSERT INTO units (org_id, code, label, decimals, is_active) VALUES
                                                                 (NULL,'piece','pièce',2,1),
                                                                 (NULL,'heure','heure',2,1),
                                                                 (NULL,'jour','jour',2,1),
                                                                 (NULL,'kg','kg',3,1);

INSERT INTO tax_rates (org_id, name, rate_percent, is_default, is_active) VALUES
                                                                              (NULL,'TVA 0%', 0.00, 0, 1),
                                                                              (NULL,'TVA 5.5%', 5.50, 0, 1),
                                                                              (NULL,'TVA 10%', 10.00, 0, 1),
                                                                              (NULL,'TVA 20%', 20.00, 1, 1);

INSERT INTO payment_methods (org_id, code, label, is_active) VALUES
                                                                 (NULL,'VIREMENT','Virement bancaire',1),
                                                                 (NULL,'CB','Carte bancaire',1),
                                                                 (NULL,'MANUAL','Saisie manuelle',1),
                                                                 (NULL,'SUMUP','SumUp',1),
                                                                 (NULL,'QONTO','Qonto',1);

-- Exemple de séquences par défaut pour une org (id=1)
-- À créer après avoir inséré l’org correspondante.
-- INSERT INTO number_sequences (org_id, doc_type, prefix, padding, reset_policy, next_value)
-- VALUES (1,'INVOICE','FAC-{YYYY}-',5,'YEAR',1),
--        (1,'QUOTE','DEV-{YYYY}-',5,'YEAR',1),
--        (1,'CREDIT_NOTE','AVOIR-{YYYY}-',5,'YEAR',1),
--        (1,'DELIVERY_NOTE','BL-{YYYY}-',5,'YEAR',1);
