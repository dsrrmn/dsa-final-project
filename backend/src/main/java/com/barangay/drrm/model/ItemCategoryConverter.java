package com.barangay.drrm.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Locale;

/**
 * Maps legacy database category strings (such as "FOOD" or "BEVERAGES") onto the canonical
 * {@link ItemCategory} enum while persisting canonical enum names.
 */
@Converter
public class ItemCategoryConverter implements AttributeConverter<ItemCategory, String> {

    private static final Logger log = LoggerFactory.getLogger(ItemCategoryConverter.class);

    @Override
    public String convertToDatabaseColumn(ItemCategory attribute) {
        return attribute != null ? attribute.name() : null;
    }

    @Override
    public ItemCategory convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return null;
        }
        String normalized = dbData.trim()
                .toUpperCase(Locale.ROOT)
                .replace('&', '_')
                .replace('-', '_')
                .replace(' ', '_');
        return switch (normalized) {
            case "FOOD", "FOOD_BEVERAGES", "FOOD_AND_BEVERAGES", "FOOD___WATER", "FOOD_WATER",
                 "WATER", "BEVERAGE", "BEVERAGES", "DRINK", "DRINKS" -> ItemCategory.FOOD_AND_WATER;
            case "MEDICINE", "MEDICINES", "MEDICAL_SUPPLIES", "FIRST_AID" -> ItemCategory.MEDICAL;
            case "RESCUE" -> ItemCategory.RESCUE_GEAR;
            case "SHELTER" -> ItemCategory.SHELTER_MATERIALS;
            case "HYGIENE", "EMERGENCY_EQUIPMENT", "OTHER", "OTHERS" -> ItemCategory.EQUIPMENT;
            default -> {
                try {
                    yield ItemCategory.valueOf(normalized);
                } catch (IllegalArgumentException ex) {
                    log.warn("Unknown inventory item category '{}'; defaulting to EQUIPMENT", dbData);
                    yield ItemCategory.EQUIPMENT;
                }
            }
        };
    }
}
