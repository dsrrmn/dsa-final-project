package com.barangay.drrm.service;

/**
 * Events InventoryService sends when stock is edited in Inventory > Items.
 * SponsorInventorySync listens, so the two features stay connected without depending on each other.
 */
public final class InventoryStockEvents {

    private InventoryStockEvents() {
    }

    /** Stock of an item was changed by `delta` in Inventory (Adjust stock). */
    public record Adjusted(Long itemId, int delta) {
    }

    /** An item was removed from Inventory. */
    public record Deleted(Long itemId) {
    }
}
