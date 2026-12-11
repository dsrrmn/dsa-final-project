package com.barangay.drrm.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Locale;

/**
 * Maps legacy or external database status strings (such as "IN_STOCK") onto
 * {@link ItemStatus} while persisting canonical enum names.
 */
@Converter
public class ItemStatusConverter implements AttributeConverter<ItemStatus, String> {

    private static final Logger log = LoggerFactory.getLogger(ItemStatusConverter.class);

    @Override
    public String convertToDatabaseColumn(ItemStatus attribute) {
        return attribute != null ? attribute.name() : null;
    }

    @Override
    public ItemStatus convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isBlank()) {
            return ItemStatus.AVAILABLE;
        }
        String normalized = dbData.trim()
                .toUpperCase(Locale.ROOT)
                .replace('-', '_')
                .replace(' ', '_');
        return switch (normalized) {
            case "IN_STOCK", "ACTIVE" -> ItemStatus.AVAILABLE;
            case "LOW" -> ItemStatus.LOW_STOCK;
            case "RESTOCK" -> ItemStatus.RESTOCK_NEEDED;
            case "NO_STOCK", "INACTIVE", "DISPOSED", "DELETED" -> ItemStatus.OUT_OF_STOCK;
            default -> {
                try {
                    yield ItemStatus.valueOf(normalized);
                } catch (IllegalArgumentException ex) {
                    log.warn("Unknown inventory item status '{}'; defaulting to OUT_OF_STOCK", dbData);
                    yield ItemStatus.OUT_OF_STOCK;
                }
            }
        };
    }
}
