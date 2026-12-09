package com.balticactual.shop.config;

import com.balticactual.shop.domain.AdminUser;
import com.balticactual.shop.repo.AdminUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Creates the single admin account on first start from ADMIN_USERNAME / ADMIN_PASSWORD.
 * Does nothing if an admin already exists, so changing the env vars later does not
 * overwrite the stored password.
 */
@Component
public class AdminBootstrap implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrap.class);

    private final AdminUserRepository admins;
    private final PasswordEncoder encoder;
    private final String username;
    private final String password;

    public AdminBootstrap(AdminUserRepository admins, PasswordEncoder encoder,
                          @Value("${app.admin.username}") String username,
                          @Value("${app.admin.password}") String password) {
        this.admins = admins;
        this.encoder = encoder;
        this.username = username;
        this.password = password;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (admins.count() > 0) {
            return;
        }
        if (username.isBlank() || password.isBlank()) {
            log.warn("No admin exists. Set ADMIN_USERNAME and ADMIN_PASSWORD to create one.");
            return;
        }
        if (password.length() < 12) {
            throw new IllegalStateException("ADMIN_PASSWORD must be at least 12 characters");
        }
        admins.save(new AdminUser(username.trim(), encoder.encode(password)));
        log.info("Created admin user '{}'", username.trim());
    }
}
