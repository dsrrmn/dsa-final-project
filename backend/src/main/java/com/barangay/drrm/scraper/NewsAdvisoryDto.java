package com.barangay.drrm.scraper;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;

public record NewsAdvisoryDto(
        String id,
        String source,
        String category,
        String title,
        String summary,
        String url,
        String publishedAt
) {
    /** Deterministic 12-char hex ID from SHA-256 of url+title. */
    public static String makeId(String url, String title) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest((url + title).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(12);
            for (byte b : hash) {
                sb.append(String.format("%02x", b));
                if (sb.length() >= 12) break;
            }
            return sb.toString();
        } catch (NoSuchAlgorithmException e) {
            // SHA-256 is guaranteed by the JVM spec
            throw new IllegalStateException(e);
        }
    }
}
