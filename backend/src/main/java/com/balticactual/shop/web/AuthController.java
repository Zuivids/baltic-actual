package com.balticactual.shop.web;

import com.balticactual.shop.dto.LoginRequest;
import com.balticactual.shop.dto.LoginResponse;
import com.balticactual.shop.dto.MfaCodeRequest;
import com.balticactual.shop.service.AdminLoginService;
import com.balticactual.shop.service.LoginException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import java.time.Duration;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Admin sign-in. Between the password and the code the session only remembers who is signing in;
 * it gets the ADMIN role after the code is accepted.
 */
@RestController
@RequestMapping("/api/admin")
public class AuthController {

    private static final String PENDING_USER = "mfa.username";
    private static final String PENDING_UNTIL = "mfa.until";
    private static final Duration CODE_TIME_LIMIT = Duration.ofMinutes(5);

    private final AdminLoginService login;
    private final SecurityContextRepository contexts;
    private final SessionAuthenticationStrategy onSignIn;

    public AuthController(AdminLoginService login, SecurityContextRepository contexts,
                          SessionAuthenticationStrategy onSignIn) {
        this.login = login;
        this.contexts = contexts;
        this.onSignIn = onSignIn;
    }

    @PostMapping("/login")
    public LoginResponse password(@Valid @RequestBody LoginRequest body,
                                  HttpServletRequest request, HttpServletResponse response) {
        LoginResponse next = login.checkPassword(body.username(), body.password());
        if (next.step() == LoginResponse.Step.DONE) {
            signIn(body.username(), request, response);
        } else {
            HttpSession session = request.getSession();
            session.setAttribute(PENDING_USER, body.username());
            session.setAttribute(PENDING_UNTIL, System.currentTimeMillis() + CODE_TIME_LIMIT.toMillis());
        }
        return next;
    }

    @PostMapping("/login/verify-mfa")
    public LoginResponse code(@Valid @RequestBody MfaCodeRequest body,
                              HttpServletRequest request, HttpServletResponse response) {
        HttpSession session = request.getSession(false);
        String username = session == null ? null : (String) session.getAttribute(PENDING_USER);
        Long until = session == null ? null : (Long) session.getAttribute(PENDING_UNTIL);
        if (username == null || until == null || System.currentTimeMillis() > until) {
            throw new LoginException(HttpStatus.UNAUTHORIZED, "The sign-in timed out. Please start again.");
        }
        login.checkCode(username, body.code());
        session.removeAttribute(PENDING_USER);
        session.removeAttribute(PENDING_UNTIL);
        signIn(username, request, response);
        return LoginResponse.done();
    }

    /** Lets the admin SPA check whether its session is still valid. */
    @GetMapping("/me")
    public Map<String, String> me(Authentication auth) {
        return Map.of("username", auth.getName());
    }

    private void signIn(String username, HttpServletRequest request, HttpServletResponse response) {
        Authentication auth = UsernamePasswordAuthenticationToken.authenticated(
                username, null, AuthorityUtils.createAuthorityList("ROLE_ADMIN"));
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        onSignIn.onAuthentication(auth, request, response); // new session id and CSRF token
        contexts.saveContext(context, request, response);
    }
}
