package com.barangay.drrm.hazardmap.model;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

import java.util.Locale;

/**
 * The enums used by the Risk Hazard Mapping module, plus the JPA converters that store them as plain
 * VARCHAR (same style as the rest of the project, which uses String columns). Converters are used
 * instead of @Enumerated(EnumType.STRING) to avoid the CHECK constraints newer Hibernate versions
 * generate for enum columns; with ddl-auto=update those would not be refreshed if a value is added later.
 */
public final class HazardMapEnums {

    private HazardMapEnums() {
    }

    /**
     * Whether a mapped zone is a safe area or a danger (hazard-prone) area.
     * The colour is what the map shows: green for SAFE, red for DANGER.
     */
    public enum ZoneType {
        SAFE("#16a34a"),
        DANGER("#dc2626");

        private static final double SAFE_FILL_OPACITY = 0.30;
        private static final double DEFAULT_DANGER_FILL_OPACITY = 0.45;

        private final String color;

        ZoneType(String color) {
            this.color = color;
        }

        public String getColor() {
            return color;
        }

        /** Fill opacity for the overlay. Danger zones get darker as the risk level rises. */
        public double fillOpacity(RiskLevel riskLevel) {
            if (this == SAFE) {
                return SAFE_FILL_OPACITY;
            }
            return riskLevel == null ? DEFAULT_DANGER_FILL_OPACITY : riskLevel.getFillOpacity();
        }
    }

    /** Risk level of a DANGER zone. Higher risk = darker red overlay. */
    public enum RiskLevel {
        LOW(0.25),
        MODERATE(0.35),
        HIGH(0.50),
        VERY_HIGH(0.65);

        private final double fillOpacity;

        RiskLevel(double fillOpacity) {
            this.fillOpacity = fillOpacity;
        }

        public double getFillOpacity() {
            return fillOpacity;
        }
    }

    /**
     * Kind of hazard a DANGER zone is prone to, and also the kind of calamity
     * recorded in the historical disaster records.
     */
    public enum HazardType {
        FLOOD,
        LANDSLIDE,
        STORM_SURGE,
        LAHAR,
        VOLCANIC_ERUPTION,
        EARTHQUAKE,
        LIQUEFACTION,
        TYPHOON,
        FIRE,
        OTHER
    }

    /**
     * How badly a calamity hit the barangay (the High / Moderate / Low badge on the Historical Records
     * screen). Declared lowest to highest, so the larger ordinal is the worse impact.
     */
    public enum ImpactLevel {
        LOW,
        MODERATE,
        HIGH;

        /** Lower-case form the frontend uses for its impact tones: "low", "moderate", "high". */
        public String toFrontendValue() {
            return name().toLowerCase(Locale.ROOT);
        }
    }

    // ------------------------------------------------------------------ JPA converters

    @Converter
    public static class ZoneTypeConverter implements AttributeConverter<ZoneType, String> {
        @Override
        public String convertToDatabaseColumn(ZoneType attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public ZoneType convertToEntityAttribute(String dbData) {
            return dbData == null ? null : ZoneType.valueOf(dbData);
        }
    }

    @Converter
    public static class RiskLevelConverter implements AttributeConverter<RiskLevel, String> {
        @Override
        public String convertToDatabaseColumn(RiskLevel attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public RiskLevel convertToEntityAttribute(String dbData) {
            return dbData == null ? null : RiskLevel.valueOf(dbData);
        }
    }

    @Converter
    public static class ImpactLevelConverter implements AttributeConverter<ImpactLevel, String> {
        @Override
        public String convertToDatabaseColumn(ImpactLevel attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public ImpactLevel convertToEntityAttribute(String dbData) {
            return dbData == null ? null : ImpactLevel.valueOf(dbData);
        }
    }

    @Converter
    public static class HazardTypeConverter implements AttributeConverter<HazardType, String> {
        @Override
        public String convertToDatabaseColumn(HazardType attribute) {
            return attribute == null ? null : attribute.name();
        }

        @Override
        public HazardType convertToEntityAttribute(String dbData) {
            return dbData == null ? null : HazardType.valueOf(dbData);
        }
    }
}
