package com.balticactual.shop.config;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.apache.commons.codec.binary.Base32;
import org.springframework.stereotype.Component;

/**
 * Time-based one-time passwords (RFC 6238), as used by Google Authenticator and similar apps:
 * HMAC-SHA1, 6 digits, 30 second steps.
 */
@Component
public class TotpUtil {

    private static final int STEP_SECONDS = 30;
    private static final int WINDOW = 1; // one step either way, for clock drift

    private final SecureRandom random = new SecureRandom();

    public String generateSecret() {
        byte[] bytes = new byte[20];
        random.nextBytes(bytes);
        return new Base32().encodeToString(bytes).replace("=", "");
    }

    public boolean verify(String secret, String code) {
        if (secret == null || code == null || !code.matches("[0-9]{6}")) {
            return false;
        }
        long step = System.currentTimeMillis() / 1000 / STEP_SECONDS;
        boolean match = false;
        for (int offset = -WINDOW; offset <= WINDOW; offset++) {
            match |= MessageDigest.isEqual(
                    codeAt(secret, step + offset).getBytes(StandardCharsets.US_ASCII),
                    code.getBytes(StandardCharsets.US_ASCII));
        }
        return match;
    }

    /** The otpauth:// address that the QR code holds. */
    public String uri(String secret, String account, String issuer) {
        String name = encode(issuer);
        return "otpauth://totp/" + name + "%3A" + encode(account) + "?secret=" + secret
                + "&issuer=" + name + "&algorithm=SHA1&digits=6&period=" + STEP_SECONDS;
    }

    private static String codeAt(String secret, long step) {
        try {
            Mac mac = Mac.getInstance("HmacSHA1");
            mac.init(new SecretKeySpec(new Base32().decode(secret), "RAW"));
            byte[] hash = mac.doFinal(java.nio.ByteBuffer.allocate(8).putLong(step).array());
            int offset = hash[hash.length - 1] & 0x0F;
            int value = java.nio.ByteBuffer.wrap(hash, offset, 4).getInt() & 0x7FFFFFFF;
            return String.format("%06d", value % 1_000_000);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Could not calculate the code", e);
        }
    }

    private static String encode(String value) {
        return URLEncoder.encode(value, StandardCharsets.UTF_8).replace("+", "%20");
    }
}
