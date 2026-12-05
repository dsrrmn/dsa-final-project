package com.barangay.drrm.dsa;

import com.barangay.drrm.model.InventoryItem;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Custom Prefix Tree (Trie) for real-time item lookup.
 * Enables O(L) prefix autocomplete on item names and SKU codes (e.g. "CAN", "CDG-2024").
 */
public class ItemSearchTrie {

    private static class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        Set<InventoryItem> items = new HashSet<>();
    }

    private final TrieNode root = new TrieNode();

    public synchronized void insert(String text, InventoryItem item) {
        if (text == null || item == null) return;
        String normalized = text.trim().toLowerCase();
        if (normalized.isEmpty()) return;

        TrieNode current = root;
        for (char ch : normalized.toCharArray()) {
            current = current.children.computeIfAbsent(ch, c -> new TrieNode());
            current.items.add(item);
        }
    }

    public synchronized List<InventoryItem> searchPrefix(String prefix) {
        if (prefix == null) return new ArrayList<>();
        String normalized = prefix.trim().toLowerCase();
        if (normalized.isEmpty()) return new ArrayList<>();

        TrieNode current = root;
        for (char ch : normalized.toCharArray()) {
            current = current.children.get(ch);
            if (current == null) {
                return new ArrayList<>();
            }
        }
        return new ArrayList<>(current.items);
    }
}
