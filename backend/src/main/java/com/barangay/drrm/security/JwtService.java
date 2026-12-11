package com.barangay.drrm.security;

import com.barangay.drrm.model.UserProfile;
import com.barangay.drrm.model.UserRole;
import com.barangay.drrm.repository.UserProfileRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

/**
 * Issues and verifies HS256 JWTs for backend-authenticated users, and optionally verifies
 * Supabase Auth HS256 JWTs when {@code SUPABASE_JWT_SECRET} is configured.
 */
@Service
public class JwtService {

    private static final Logger log = LoggerFactory.getLogger(JwtService.class);
    private static final Base64.Encoder URL_ENCODER = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder URL_DECODER = Base64.getUrlDecoder();
    private static final String DEV_FALLBACK_JWT_SECRET =
            "barangay-drrm-local-dev-jwt-secret-change-in-production-2026";

    private final ObjectMapper objectMapper;
    private final UserProfileRepository userProfileRepository;

    @Value("${app.security.jwt-secret:}")
    private String configuredJwtSecret;

    @Value("${app.security.supabase-jwt-secret:}")
    private String configuredSupabaseSecret;

    @Value("${app.security.jwt-expiration-ms:86400000}")
    private long expirationMs;

    private byte[] signingKey;
    private byte[] supabaseKey;

    public JwtService(ObjectMapper objectMapper, UserProfileRepository userProfileRepository) {
        this.objectMapper = objectMapper;
        this.userProfileRepository = userProfileRepository;
    }

    @PostConstruct
    public void init() {
        String raw = resolveSecret(configuredJwtSecret, "APP_JWT_SECRET");
        if (raw == null) {
            log.warn("APP_JWT_SECRET is not configured. Using local development fallback JWT secret; set APP_JWT_SECRET before deploying.");
            raw = DEV_FALLBACK_JWT_SECRET;
        }
        this.signingKey = normalizeSecretBytes(raw);

        String supa = resolveSecret(configuredSupabaseSecret, "SUPABASE_JWT_SECRET");
        this.supabaseKey = supa != null ? supa.getBytes(StandardCharsets.UTF_8) : null;
    }

    public String generateToken(UserProfile user) {
        long nowSeconds = Instant.now().getEpochSecond();
        long expSeconds = nowSeconds + Math.max(60L, expirationMs / 1000L);

        Map<String, Object> header = Map.of("alg", "HS256", "typ", "JWT");
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("sub", user.getId().toString());
        payload.put("email", user.getEmail());
        payload.put("role", user.getRole().name());
        payload.put("iat", nowSeconds);
        payload.put("exp", expSeconds);

        try {
            String encodedHeader = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(header));
            String encodedPayload = URL_ENCODER.encodeToString(objectMapper.writeValueAsBytes(payload));
            String signingInput = encodedHeader + "." + encodedPayload;
            String signature = URL_ENCODER.encodeToString(hmacSha256(signingInput, signingKey));
            return signingInput + "." + signature;
        } catch (Exception e) {
            throw new IllegalStateException("Failed to sign JWT token", e);
        }
    }

    public Optional<AuthenticatedUser> parseAndVerify(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        String[] parts = token.split("\\.");
        if (parts.length != 3) {
            return Optional.empty();
        }
        String signingInput = parts[0] + "." + parts[1];
        byte[] providedSig;
        try {
            providedSig = URL_DECODER.decode(parts[2]);
        } catch (IllegalArgumentException e) {
            return Optional.empty();
        }

        boolean verifiedApp = verifySignature(signingInput, providedSig, signingKey);
        boolean verifiedSupabase = !verifiedApp && supabaseKey != null && verifySignature(signingInput, providedSig, supabaseKey);
        if (!verifiedApp && !verifiedSupabase) {
            return Optional.empty();
        }

        try {
            byte[] headerBytes = URL_DECODER.decode(parts[0]);
            Map<String, Object> header = objectMapper.readValue(headerBytes, new TypeReference<>() {});
            if (!"HS256".equalsIgnoreCase(String.valueOf(header.get("alg")))) {
                return Optional.empty();
            }

            byte[] payloadBytes = URL_DECODER.decode(parts[1]);
            Map<String, Object> claims = objectMapper.readValue(payloadBytes, new TypeReference<>() {});

            Object expObj = claims.get("exp");
            if (expObj instanceof Number expNum) {
                if (Instant.now().getEpochSecond() >= expNum.longValue()) {
                    return Optional.empty();
                }
            }

            Object subObj = claims.get("sub");
            if (subObj == null) {
                return Optional.empty();
            }
            UUID userId = UUID.fromString(subObj.toString());
            String email = claims.get("email") != null ? claims.get("email").toString() : "";

            if (verifiedApp) {
                UserRole role = parseRole(claims.get("role"));
                return Optional.of(new AuthenticatedUser(userId, email, role));
            }

            // Supabase JWT: look up authoritative local role if available; never turn a transient DB hiccup into 401.
            try {
                Optional<UserProfile> profileOpt = userProfileRepository.findById(userId);
                if (profileOpt.isPresent()) {
                    UserProfile profile = profileOpt.get();
                    return Optional.of(new AuthenticatedUser(profile.getId(), profile.getEmail(), profile.getRole()));
                }
            } catch (Exception dbEx) {
                log.warn("Could not look up Supabase user {} in user_profiles; defaulting to CITIZEN: {}", userId, dbEx.getMessage());
            }

            return Optional.of(new AuthenticatedUser(userId, email, UserRole.CITIZEN));
        } catch (Exception e) {
            return Optional.empty();
        }
    }

    private static UserRole parseRole(Object rawRole) {
        if (rawRole == null) {
            return UserRole.CITIZEN;
        }
        try {
            return UserRole.valueOf(rawRole.toString().trim().toUpperCase(java.util.Locale.ROOT));
        } catch (IllegalArgumentException e) {
            return UserRole.CITIZEN;
        }
    }

    private static boolean verifySignature(String signingInput, byte[] providedSig, byte[] key) {
        if (key == null) return false;
        byte[] expectedSig = hmacSha256(signingInput, key);
        return MessageDigest.isEqual(expectedSig, providedSig);
    }

    private static byte[] hmacSha256(String data, byte[] key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(key, "HmacSHA256"));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("HmacSHA256 unavailable", e);
        }
    }

    private static String resolveSecret(String configured, String envName) {
        String candidate = configured;
        if (candidate == null || candidate.isBlank()) {
            candidate = System.getenv(envName);
        }
        if (candidate == null || candidate.isBlank() || candidate.startsWith("replace_with_")) {
            return null;
        }
        return candidate.trim();
    }

    private static byte[] normalizeSecretBytes(String secret) {
        byte[] raw = secret.getBytes(StandardCharsets.UTF_8);
        if (raw.length >= 32) {
            return raw;
        }
        try {
            return MessageDigest.getInstance("SHA-256").digest(raw);
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
