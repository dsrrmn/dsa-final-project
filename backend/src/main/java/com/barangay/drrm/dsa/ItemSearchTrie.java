package com.barangay.drrm.dsa;

import com.barangay.drrm.model.InventoryItem;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Custom Prefix Tree (Trie) for real-time item lookup.
 * Deduplicates by item ID so updates/multiple keys never return duplicate rows.
 */
public class ItemSearchTrie {

    private static class TrieNode {
        Map<Character, TrieNode> children = new HashMap<>();
        Map<Long, InventoryItem> itemsById = new LinkedHashMap<>();
    }

    private final TrieNode root = new TrieNode();

    public synchronized void insert(String text, InventoryItem item) {
        if (text == null || item == null || item.getId() == null) return;
        String normalized = text.trim().toLowerCase();
        if (normalized.isEmpty()) return;

        TrieNode current = root;
        for (char ch : normalized.toCharArray()) {
            current = current.children.computeIfAbsent(ch, c -> new TrieNode());
            current.itemsById.put(item.getId(), item);
        }
    }

    public synchronized void removeById(Long itemId) {
        if (itemId == null) return;
        removeFromNode(root, itemId);
    }

    private void removeFromNode(TrieNode node, Long itemId) {
        node.itemsById.remove(itemId);
        for (TrieNode child : node.children.values()) {
            removeFromNode(child, itemId);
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
        return new ArrayList<>(current.itemsById.values());
    }
}
