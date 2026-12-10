package com.balticactual.shop.service;

import com.balticactual.shop.config.RateLimiter;
import com.balticactual.shop.config.TotpUtil;
import com.balticactual.shop.domain.AdminUser;
import com.balticactual.shop.dto.LoginResponse;
import com.balticactual.shop.repo.AdminUserRepository;
import java.time.Duration;
import java.util.Locale;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** The two steps of the admin sign-in: password, then a code from the authenticator app. */
@Service
public class AdminLoginService {

    private static final Logger log = LoggerFactory.getLogger(AdminLoginService.class);
    private static final String ISSUER = "Baltic Actual Admin";

    /** Wrong passwords and wrong codes together, per username, before it is locked for LOCKOUT. */
    private static final int MAX_FAILURES = 5;
    private static final Duration LOCKOUT = Duration.ofMinutes(15);

    private final AdminUserRepository admins;
    private final PasswordEncoder encoder;
    private final TotpUtil totp;
    private final RateLimiter limiter;
    private final boolean mfaRequired;
    private final String dummyHash;

    public AdminLoginService(AdminUserRepository admins, PasswordEncoder encoder, TotpUtil totp,
                             RateLimiter limiter, @Value("${app.mfa-enabled:true}") boolean mfaRequired) {
        this.admins = admins;
        this.encoder = encoder;
        this.totp = totp;
        this.limiter = limiter;
        this.mfaRequired = mfaRequired;
        this.dummyHash = encoder.encode("no such user");
    }

    @Transactional
    public LoginResponse checkPassword(String username, String password) {
        rejectIfLocked(username);
        AdminUser user = admins.findByUsername(username).orElse(null);
        // always run the hash comparison, so timing does not reveal which usernames exist
        boolean ok = encoder.matches(password, user == null ? dummyHash : user.getPasswordHash());
        if (user == null || !ok) {
            fail(username);
            throw new LoginException(HttpStatus.UNAUTHORIZED, "Invalid username or password.");
        }
        if (!mfaRequired) {
            return LoginResponse.done();
        }
        if (user.isMfaEnabled()) {
            return LoginResponse.code();
        }
        if (user.getTotpSecret() == null) {
            user.setTotpSecret(totp.generateSecret());
        }
        return LoginResponse.setup(user.getTotpSecret(), totp.uri(user.getTotpSecret(), user.getUsername(), ISSUER));
    }

    @Transactional
    public void checkCode(String username, String code) {
        rejectIfLocked(username);
        AdminUser user = admins.findByUsername(username)
                .orElseThrow(() -> new LoginException(HttpStatus.UNAUTHORIZED, "Please sign in again."));
        // wrong codes count with wrong passwords: a stolen password cannot be used to guess codes
        if (!totp.verify(user.getTotpSecret(), code)) {
            fail(username);
            throw new LoginException(HttpStatus.UNAUTHORIZED, "Wrong code. Try again.");
        }
        limiter.reset(key(username));
        user.enableMfa();
    }

    private void rejectIfLocked(String username) {
        long seconds = limiter.blockedFor(key(username), MAX_FAILURES);
        if (seconds > 0) {
            throw new LoginException(HttpStatus.TOO_MANY_REQUESTS,
                    "Too many failed attempts. Try again in " + (seconds + 59) / 60 + " minutes.");
        }
    }

    private void fail(String username) {
        limiter.tryAcquire(key(username), MAX_FAILURES, LOCKOUT);
        log.warn("Failed admin sign-in");
    }

    private static String key(String username) {
        return "login-failures:" + username.trim().toLowerCase(Locale.ROOT);
    }
}
