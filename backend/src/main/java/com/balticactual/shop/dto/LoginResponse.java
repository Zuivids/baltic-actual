package com.balticactual.shop.dto;

import com.fasterxml.jackson.annotation.JsonInclude;

/**
 * What the login screen does next. The secret and otpauth address are only sent while the
 * authenticator app is being set up.
 */
@JsonInclude(JsonInclude.Include.NON_NULL)
public record LoginResponse(Step step, String secret, String otpauthUri) {

    public enum Step { DONE, CODE, SETUP }

    public static LoginResponse done() { return new LoginResponse(Step.DONE, null, null); }
    public static LoginResponse code() { return new LoginResponse(Step.CODE, null, null); }
    public static LoginResponse setup(String secret, String uri) { return new LoginResponse(Step.SETUP, secret, uri); }
}
