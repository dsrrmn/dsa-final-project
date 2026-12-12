package com.barangay.drrm.service;

import com.barangay.drrm.model.InventoryItem;

import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Categories of sponsor donations. They follow the Inventory item a donation is linked to, grouped as:
 * Food, Beverages, Medical, Rescue Gear, Medicine, Others.
 */
public final class SponsorCategories {

    private SponsorCategories() {
    }

    /** Stored key -> label shown in Inventory (and on the public View All Goods tags). */
    public static final Map<String, String> LABELS = new LinkedHashMap<>();

    static {
        LABELS.put("FOOD", "Food");
        LABELS.put("BEVERAGES", "Beverages");
        LABELS.put("MEDICAL", "Medical");
        LABELS.put("RESCUE_GEAR", "Rescue Gear");
        LABELS.put("MEDICINE", "Medicine");
        LABELS.put("OTHERS", "Others");
    }

    /** The category of a donation linked to this Inventory item. */
    @SuppressWarnings("deprecation") // legacy values: rows not yet migrated
    public static String fromInventory(InventoryItem item) {
        return switch (item.getCategory()) {
            case FOOD, FOOD_AND_WATER -> "FOOD";
            case BEVERAGES -> "BEVERAGES";
            case MEDICINE -> "MEDICINE";
            case MEDICAL, MEDICAL_EQUIPMENT -> "MEDICAL";
            case RESCUE_GEAR -> "RESCUE_GEAR";
            case EQUIPMENT -> "Medical Equipment".equalsIgnoreCase(item.getSubcategory()) ? "MEDICAL"
                    : "Rescue Gear".equalsIgnoreCase(item.getSubcategory()) ? "RESCUE_GEAR" : "OTHERS";
            default -> "OTHERS";
        };
    }

    /** Older saved values (WATER, HYGIENE, SHELTER) mapped onto the Inventory groups. */
    public static String normalize(String stored) {
        String key = stored == null ? "" : stored.trim().toUpperCase(Locale.ROOT).replace(' ', '_');
        if (LABELS.containsKey(key)) return key;
        return switch (key) {
            case "WATER" -> "BEVERAGES";
            case "FOOD_AND_WATER" -> "FOOD";
            default -> "OTHERS"; // HYGIENE, SHELTER, anything else
        };
    }
}
