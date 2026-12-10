-- Authenticator app (TOTP) sign-in for the admin.
ALTER TABLE admin_user
    ADD COLUMN totp_secret VARCHAR(64) NULL,
    ADD COLUMN mfa_enabled BOOLEAN     NOT NULL DEFAULT FALSE;
