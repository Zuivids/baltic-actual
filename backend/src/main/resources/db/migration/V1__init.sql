CREATE TABLE admin_user (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    username      VARCHAR(64)  NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    created_at    DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_admin_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE product (
    id          BIGINT       NOT NULL AUTO_INCREMENT,
    slug        VARCHAR(160) NOT NULL,
    name        VARCHAR(150) NOT NULL,
    description TEXT         NULL,
    price_cents INT          NOT NULL,
    currency    CHAR(3)      NOT NULL DEFAULT 'EUR',
    stock       INT          NOT NULL DEFAULT 0,
    image_url   VARCHAR(255) NULL,
    active      BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at  DATETIME(6)  NOT NULL,
    updated_at  DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_product_slug (slug),
    KEY idx_product_active (active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
