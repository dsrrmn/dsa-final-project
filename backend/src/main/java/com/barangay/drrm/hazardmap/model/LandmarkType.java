package com.barangay.drrm.hazardmap.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * Pinpoint landmarks shown on the barangay map. BARANGAY_HALL and HEALTH_CENTER are stored in the
 * new hazard_map_landmarks table. EVACUATION_CENTER is NOT stored there: it is read from the
 * existing evacuation_centers table so the data is never duplicated.
 */
public enum LandmarkType {
    BARANGAY_HALL("#1d4ed8"),
    HEALTH_CENTER("#0d9488"),
    EVACUATION_CENTER("#f59e0b");

    private final String color;

    LandmarkType(String color) {
        this.color = color;
    }

    public String getColor() {
        return color;
    }

    /** Stored as plain VARCHAR (same approach as HazardMapEnums). */
    @Converter
    public static class LandmarkTypeConverter implements AttributeConverter<LandmarkType, String> {
        @Override
        public String convertToDatabaseColumn(LandmarkType attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public LandmarkType convertToEntityAttribute(String dbData) {
            return dbData == null ? null : LandmarkType.valueOf(dbData);
        }
    }
}