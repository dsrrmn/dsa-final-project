package com.barangay.drrm.util;

import java.util.Set;

/**
 * Formats item and bundle names into uniform Title Case (e.g., "Tubig ni Rovelyn", "Canned Goods").
 */
public final class NameFormatter {

    private static final Set<String> MINOR_WORDS = Set.of(
            "a", "an", "and", "as", "at", "but", "by", "for", "from", "in", "into",
            "nor", "of", "on", "or", "over", "per", "the", "to", "vs", "with",
            "ang", "ay", "kay", "kina", "na", "ng", "ni", "nina", "o", "para", "sa", "si", "sina"
    );

    private NameFormatter() {
    }

    public static String toUniformTitleCase(String input) {
        if (input == null) {
            return null;
        }
        String trimmed = input.trim().replaceAll("\\s+", " ");
        if (trimmed.isEmpty()) {
            return "";
        }

        String[] words = trimmed.split(" ");
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < words.length; i++) {
            if (i > 0) {
                sb.append(' ');
            }
            String lower = words[i].toLowerCase();
            if (i > 0 && i < words.length - 1 && MINOR_WORDS.contains(lower)) {
                sb.append(lower);
            } else {
                sb.append(capitalizeFirstLetter(lower));
            }
        }
        return sb.toString();
    }

    private static String capitalizeFirstLetter(String word) {
        char[] chars = word.toCharArray();
        for (int i = 0; i < chars.length; i++) {
            if (Character.isLetter(chars[i])) {
                chars[i] = Character.toUpperCase(chars[i]);
                break;
            }
        }
        return new String(chars);
    }
}
