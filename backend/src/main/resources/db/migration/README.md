# Database migrations (Flyway)

All schema changes and real data inserts go here as versioned SQL, named `V<number>__<description>.sql`
(two underscores), for example `V2__add_shipping_tables.sql` or `V3__insert_real_products.sql`.

Rules:
- Never edit a file after it has been applied anywhere (Flyway checksums it and refuses to start).
  Add a new higher-numbered file instead.
- Version numbers must be unique and increasing. `deploy.bat` checks this before building.
- They run automatically when the backend starts. In a release, `run.bat migrate` applies them
  without starting the web server.
- Sample/test data does not belong here. It goes in `../dev-seed` (dev profile only).
