package com.barangay.drrm.model;

public enum ItemStatus {
    AVAILABLE("Available / In Stock"),
    LOW_STOCK("Low Stock"),
    RESTOCK_NEEDED("Restock Needed"),
    OUT_OF_STOCK("Out of Stock"),
    EXPIRED("Expired"),
    ARCHIVED("Archived");

    private final String label;

    ItemStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
