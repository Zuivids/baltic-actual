-- Readable terminal name and address, copied at checkout. Orders placed earlier have none.
ALTER TABLE shop_order ADD COLUMN terminal_name VARCHAR(255) NULL AFTER terminal_id;
