-- Guest orders (no customer accounts). public_id is an unguessable UUID used in URLs.
CREATE TABLE shop_order (
    id                BIGINT       NOT NULL AUTO_INCREMENT,
    public_id         CHAR(36)     NOT NULL,
    status            VARCHAR(20)  NOT NULL,
    customer_name     VARCHAR(100) NOT NULL,
    customer_email    VARCHAR(254) NOT NULL,
    customer_phone    VARCHAR(30)  NOT NULL,
    shipping_method   VARCHAR(30)  NOT NULL,
    terminal_id       VARCHAR(64)  NULL,
    subtotal_cents    INT          NOT NULL,
    shipping_cents    INT          NOT NULL,
    total_cents       INT          NOT NULL,
    currency          CHAR(3)      NOT NULL,
    terms_accepted_at DATETIME(6)  NOT NULL,
    created_at        DATETIME(6)  NOT NULL,
    updated_at        DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_shop_order_public_id (public_id),
    KEY idx_shop_order_status_created (status, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Price and name are copied at purchase time so later product edits never change old orders.
CREATE TABLE order_item (
    id               BIGINT       NOT NULL AUTO_INCREMENT,
    order_id         BIGINT       NOT NULL,
    product_id       BIGINT       NOT NULL,
    product_name     VARCHAR(150) NOT NULL,
    unit_price_cents INT          NOT NULL,
    quantity         INT          NOT NULL,
    line_total_cents INT          NOT NULL,
    PRIMARY KEY (id),
    KEY idx_order_item_order (order_id),
    KEY idx_order_item_product (product_id),
    CONSTRAINT fk_order_item_order   FOREIGN KEY (order_id)   REFERENCES shop_order (id) ON DELETE CASCADE,
    CONSTRAINT fk_order_item_product FOREIGN KEY (product_id) REFERENCES product (id)    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE payment (
    id           BIGINT       NOT NULL AUTO_INCREMENT,
    order_id     BIGINT       NOT NULL,
    provider     VARCHAR(30)  NOT NULL,
    provider_ref VARCHAR(100) NOT NULL,
    status       VARCHAR(20)  NOT NULL,
    amount_cents INT          NOT NULL,
    created_at   DATETIME(6)  NOT NULL,
    updated_at   DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_payment_provider_ref (provider, provider_ref),
    KEY idx_payment_order (order_id),
    CONSTRAINT fk_payment_order FOREIGN KEY (order_id) REFERENCES shop_order (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
