package com.barangay.drrm.model;

public enum ItemCategory {
    FOOD_AND_WATER("Food & Water"),
    MEDICAL("Medical Supplies"),
    RESCUE_GEAR("Rescue Gear"),
    CLOTHING("Clothing"),
    SHELTER_MATERIALS("Shelter Materials"),
    EQUIPMENT("Emergency Equipment");

    private final String displayName;

    ItemCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
