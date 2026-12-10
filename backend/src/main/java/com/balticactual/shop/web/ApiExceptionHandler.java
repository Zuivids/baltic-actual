package com.balticactual.shop.web;

import com.balticactual.shop.service.ConflictException;
import com.balticactual.shop.service.LoginException;
import com.balticactual.shop.service.NotFoundException;
import com.balticactual.shop.service.PaymentsUnavailableException;
import com.balticactual.shop.service.TerminalsUnavailableException;
import com.balticactual.shop.service.UnknownTerminalException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/** Returns small, uniform JSON errors and never leaks stack traces or internals. */
@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(LoginException.class)
    public ResponseEntity<Map<String, Object>> login(LoginException e) {
        return body(e.status(), e.getMessage(), null);
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Map<String, Object>> notFound(NotFoundException e) {
        return body(HttpStatus.NOT_FOUND, e.getMessage(), null);
    }

    @ExceptionHandler(ConflictException.class)
    public ResponseEntity<Map<String, Object>> conflict(ConflictException e) {
        return body(HttpStatus.CONFLICT, e.getMessage(), null);
    }

    @ExceptionHandler(PaymentsUnavailableException.class)
    public ResponseEntity<Map<String, Object>> paymentsUnavailable(PaymentsUnavailableException e) {
        return body(HttpStatus.SERVICE_UNAVAILABLE, e.getMessage(), null);
    }

    @ExceptionHandler(TerminalsUnavailableException.class)
    public ResponseEntity<Map<String, Object>> terminalsUnavailable(TerminalsUnavailableException e) {
        return body(HttpStatus.SERVICE_UNAVAILABLE, e.getMessage(), null);
    }

    @ExceptionHandler(UnknownTerminalException.class)
    public ResponseEntity<Map<String, Object>> unknownTerminal(UnknownTerminalException e) {
        return body(HttpStatus.BAD_REQUEST, "Validation failed", Map.of("shipping.terminalId", e.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> invalid(MethodArgumentNotValidException e) {
        Map<String, String> fields = new LinkedHashMap<>();
        e.getBindingResult().getFieldErrors()
                .forEach(f -> fields.putIfAbsent(f.getField(), f.getDefaultMessage()));
        return body(HttpStatus.BAD_REQUEST, "Validation failed", fields);
    }

    /** Malformed JSON, wrong types, unknown enum values. */
    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> unreadable() {
        return body(HttpStatus.BAD_REQUEST, "Malformed request", null);
    }

    /** A query or path parameter of the wrong type, e.g. an unknown status. */
    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, Object>> wrongType() {
        return body(HttpStatus.BAD_REQUEST, "Malformed request", null);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> badRequest(IllegalArgumentException e) {
        return body(HttpStatus.BAD_REQUEST, e.getMessage(), null);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> tooLarge() {
        return body(HttpStatus.PAYLOAD_TOO_LARGE, "File too large (max 5 MB)", null);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> other(Exception e) {
        if (e instanceof ErrorResponse er) { // framework 404 / 405 / 415 etc. keep their status
            HttpStatus s = HttpStatus.valueOf(er.getStatusCode().value());
            return body(s, s.getReasonPhrase(), null);
        }
        log.error("Unhandled error", e);
        return body(HttpStatus.INTERNAL_SERVER_ERROR, "Internal error", null);
    }

    private ResponseEntity<Map<String, Object>> body(HttpStatus s, String msg, Object fields) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("status", s.value());
        m.put("message", msg);
        if (fields != null) m.put("fields", fields);
        return ResponseEntity.status(s).body(m);
    }
}
