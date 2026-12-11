package com.barangay.drrm.hazardmap.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

/** Business/validation error raised by the Risk Hazard Mapping module. */
public class HazardMapException extends RuntimeException {

    private final HttpStatus status;

    public HazardMapException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public HazardMapException(HttpStatus status, String message, Throwable cause) {
        super(message, cause);
        this.status = status;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public static HazardMapException badRequest(String message) {
        return new HazardMapException(HttpStatus.BAD_REQUEST, message);
    }

    public static HazardMapException notFound(String message) {
        return new HazardMapException(HttpStatus.NOT_FOUND, message);
    }

    public static HazardMapException conflict(String message) {
        return new HazardMapException(HttpStatus.CONFLICT, message);
    }

    /**
     * Error handling for the hazard-map controllers ONLY (scoped by basePackages), so the
     * responses of the existing controllers (health, news, ...) are not affected.
     */
    @RestControllerAdvice(basePackages = "com.barangay.drrm.hazardmap")
    public static class Handler {

        private static final Logger log = LoggerFactory.getLogger(HazardMapException.class);

        @ExceptionHandler(HazardMapException.class)
        public ResponseEntity<Map<String, Object>> handleHazardMap(HazardMapException ex) {
            if (ex.getStatus().is5xxServerError()) {
                log.error("Hazard map error: {}", ex.getMessage(), ex);
            }
            return body(ex.getStatus(), ex.getMessage());
        }

        @ExceptionHandler(HttpMessageNotReadableException.class)
        public ResponseEntity<Map<String, Object>> handleUnreadable(HttpMessageNotReadableException ex) {
            return body(HttpStatus.BAD_REQUEST,
                    "Request body is missing or malformed. Check the JSON syntax, field types and enum values.");
        }

        @ExceptionHandler(MethodArgumentTypeMismatchException.class)
        public ResponseEntity<Map<String, Object>> handleTypeMismatch(MethodArgumentTypeMismatchException ex) {
            return body(HttpStatus.BAD_REQUEST,
                    "Invalid value for parameter '" + ex.getName() + "'. Enum values are UPPERCASE; dates are yyyy-MM-dd.");
        }

        private static ResponseEntity<Map<String, Object>> body(HttpStatus status, String message) {
            Map<String, Object> map = new LinkedHashMap<>();
            map.put("timestamp", OffsetDateTime.now().toString());
            map.put("status", status.value());
            map.put("error", status.getReasonPhrase());
            map.put("message", message);
            return ResponseEntity.status(status).body(map);
        }
    }
}
