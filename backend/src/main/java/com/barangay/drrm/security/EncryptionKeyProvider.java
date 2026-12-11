package com.barangay.drrm.security;

import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

/**
 * Resolves the 256-bit AES key from {@code APP_DATA_ENCRYPTION_KEY} ({@code app.security.encryption-key})
 * and registers it with {@link AesGcmAttributeConverter} for JPA at-rest PII encryption.
 */
@Component
public class EncryptionKeyProvider {

    private static final Logger log = LoggerFactory.getLogger(EncryptionKeyProvider.class);
    private static final String DEV_FALLBACK_SEED = "barangay-drrm-local-dev-encryption-key-change-in-prod";

    @Value("${app.security.encryption-key:}")
    private String configuredKey;

    @PostConstruct
    public void init() {
        String raw = configuredKey;
        if (raw == null || raw.isBlank()) {
            raw = System.getenv("APP_DATA_ENCRYPTION_KEY");
        }
        if (raw == null || raw.isBlank() || raw.startsWith("replace_with_")) {
            log.warn("APP_DATA_ENCRYPTION_KEY is not configured. Using local development fallback AES-256 key; set APP_DATA_ENCRYPTION_KEY before deploying.");
            AesGcmAttributeConverter.setSecretKey(deriveSha256Key(DEV_FALLBACK_SEED));
            return;
        }
        AesGcmAttributeConverter.setSecretKey(parseKey(raw.trim()));
    }

    public static SecretKey parseKey(String raw) {
        try {
            byte[] decoded = Base64.getDecoder().decode(raw);
            if (decoded.length == 32) {
                return new SecretKeySpec(decoded, "AES");
            }
        } catch (IllegalArgumentException ignored) {
            // Fall through to hex or passphrase derivation
        }
        if (raw.length() == 64 && raw.matches("^[0-9a-fA-F]{64}$")) {
            byte[] bytes = new byte[32];
            for (int i = 0; i < 32; i++) {
                bytes[i] = (byte) Integer.parseInt(raw.substring(i * 2, i * 2 + 2), 16);
            }
            return new SecretKeySpec(bytes, "AES");
        }
        return deriveSha256Key(raw);
    }

    private static SecretKey deriveSha256Key(String input) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest(input.getBytes(StandardCharsets.UTF_8));
            return new SecretKeySpec(hash, "AES");
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
