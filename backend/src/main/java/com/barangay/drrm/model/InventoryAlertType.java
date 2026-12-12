package com.barangay.drrm.model;

/** What an inventory alert to the mayor is about. */
public enum InventoryAlertType {
    /** The whole product (all supplies and brands) has no usable stock left. */
    OUT_OF_STOCK("Out of stock"),
    /** The product is at or below half its low stock threshold. */
    RESTOCK_NEEDED("Restock needed"),
    /** The product is at or below its low stock threshold. */
    LOW_STOCK("Low stock"),
    /** A supply has expired stock. */
    EXPIRED("Expired stock"),
    /** A supply expires within the configured number of days. */
    EXPIRING_SOON("Expiring soon");

    private final String label;

    InventoryAlertType(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
