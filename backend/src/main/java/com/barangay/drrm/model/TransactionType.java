package com.barangay.drrm.model;

public enum TransactionType {
    ADD_STOCK("Stock Addition"),
    REMOVE_STOCK("Stock Removal"),
    UPDATE_DETAILS("Details Update"),
    MANUAL_ADJUSTMENT("Manual Adjustment"),
    RELIEF_DISPATCH("Relief Operation Dispatch"),
    KIT_ASSEMBLY("Kit / Bundle Assembly"),
    EXPIRED_DISPOSAL("Expired Stock Disposal");

    private final String description;

    TransactionType(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
