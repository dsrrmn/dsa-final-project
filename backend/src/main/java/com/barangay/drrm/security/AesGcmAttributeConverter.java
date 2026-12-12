package com.barangay.drrm.security;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import javax.crypto.Cipher;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.SecretKeySpec;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.Base64;

/**
 * JPA AttributeConverter providing AES-256-GCM authenticated encryption at rest for sensitive PII columns
 * (such as {@code contact_number}, {@code address}, and {@code reporter_contact}).
 *
 * <p>Values are stored with an {@code enc:v1:} prefix containing a random 12-byte IV + ciphertext + 128-bit GCM tag.
 * Legacy unencrypted database values without the prefix are read transparently as plaintext so existing rows remain readable.
 */
@Converter
public class AesGcmAttributeConverter implements AttributeConverter<String, String> {

    public static final String CIPHER_PREFIX = "enc:v1:";
    private static final String TRANSFORMATION = "AES/GCM/NoPadding";
    private static final int IV_LENGTH_BYTES = 12;
    private static final int TAG_LENGTH_BITS = 128;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private static volatile SecretKey activeKey = defaultKey();

    static void setSecretKey(SecretKey key) {
        if (key != null) {
            activeKey = key;
        }
    }

    /** Exposed for unit tests to verify encryption with an explicit 32-byte key. */
    public static void setSecretKeyForTests(SecretKey key) {
        setSecretKey(key);
    }

    private static SecretKey defaultKey() {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest("barangay-drrm-local-dev-encryption-key-change-in-prod".getBytes(StandardCharsets.UTF_8));
            return new SecretKeySpec(hash, "AES");
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Unable to initialize fallback AES key", e);
        }
    }

    @Override
    public String convertToDatabaseColumn(String attribute) {
        return encrypt(attribute);
    }

    @Override
    public String convertToEntityAttribute(String dbData) {
        return decrypt(dbData);
    }

    public static String encrypt(String plaintext) {
        if (plaintext == null) {
            return null;
        }
        if (plaintext.startsWith(CIPHER_PREFIX)) {
            return plaintext;
        }
        try {
            byte[] iv = new byte[IV_LENGTH_BYTES];
            SECURE_RANDOM.nextBytes(iv);

            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.ENCRYPT_MODE, activeKey, new GCMParameterSpec(TAG_LENGTH_BITS, iv));
            byte[] encrypted = cipher.doFinal(plaintext.getBytes(StandardCharsets.UTF_8));

            byte[] combined = ByteBuffer.allocate(iv.length + encrypted.length)
                    .put(iv)
                    .put(encrypted)
                    .array();
            return CIPHER_PREFIX + Base64.getEncoder().encodeToString(combined);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Failed to encrypt sensitive PII column", e);
        }
    }

    public static String decrypt(String stored) {
        if (stored == null) {
            return null;
        }
        if (!stored.startsWith(CIPHER_PREFIX)) {
            // Legacy unencrypted row prior to AES-256-GCM migration.
            return stored;
        }
        try {
            byte[] combined = Base64.getDecoder().decode(stored.substring(CIPHER_PREFIX.length()));
            if (combined.length <= IV_LENGTH_BYTES) {
                throw new IllegalStateException("Encrypted PII payload is malformed");
            }
            byte[] iv = new byte[IV_LENGTH_BYTES];
            byte[] ciphertext = new byte[combined.length - IV_LENGTH_BYTES];
            System.arraycopy(combined, 0, iv, 0, IV_LENGTH_BYTES);
            System.arraycopy(combined, IV_LENGTH_BYTES, ciphertext, 0, ciphertext.length);

            Cipher cipher = Cipher.getInstance(TRANSFORMATION);
            cipher.init(Cipher.DECRYPT_MODE, activeKey, new GCMParameterSpec(TAG_LENGTH_BITS, iv));
            byte[] plaintext = cipher.doFinal(ciphertext);
            return new String(plaintext, StandardCharsets.UTF_8);
        } catch (GeneralSecurityException | IllegalArgumentException e) {
            throw new IllegalStateException("Failed to decrypt sensitive PII column", e);
        }
    }
}
