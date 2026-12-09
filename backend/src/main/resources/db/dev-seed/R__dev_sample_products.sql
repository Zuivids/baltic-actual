-- DEV ONLY sample data (placeholder patches from the old static shop page).
-- Loaded only with the "dev" profile. Repeatable: re-applied if this file changes.
-- INSERT IGNORE keeps rows you edited in the admin panel; it only adds missing slugs.
INSERT IGNORE INTO product (slug, name, description, price_cents, currency, stock, image_url, active, created_at, updated_at) VALUES
('night-ops-patch', 'Night Ops Patch', 'Placeholder sample patch.', 950,  'EUR', 10, '/images/patch-1.svg', TRUE, NOW(6), NOW(6)),
('crosshair-patch', 'Crosshair Patch', 'Placeholder sample patch.', 725,  'EUR', 10, '/images/patch-2.svg', TRUE, NOW(6), NOW(6)),
('thin-line-patch', 'Thin Line Patch', 'Placeholder sample patch.', 1100, 'EUR', 10, '/images/patch-3.svg', TRUE, NOW(6), NOW(6)),
('compass-patch',   'Compass Patch',   'Placeholder sample patch.', 875,  'EUR', 10, '/images/patch-4.svg', TRUE, NOW(6), NOW(6)),
('skull-ops-patch', 'Skull Ops Patch', 'Placeholder sample patch.', 1230, 'EUR', 10, '/images/patch-5.svg', TRUE, NOW(6), NOW(6));
