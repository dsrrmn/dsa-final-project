package com.barangay.drrm.model;

/**
 * Main item categories.
 *
 * <p>{@link ChartGroup} is a display grouping only, used by the dashboard stock distribution chart:
 * Food, Beverages, Medicine and Equipment get their own segment; Shelter Materials, Clothing and
 * Hygiene Supplies share the "Others" segment. "Others" is never a stored category.
 *
 * <p>Deprecated values are kept so existing database rows still load; they are migrated to an
 * active category at startup (see InventoryService#migrateLegacyCategories).
 */
public enum ItemCategory {
    FOOD("Food", ChartGroup.MAIN, true),
    BEVERAGES("Beverages", ChartGroup.MAIN, true),
    MEDICINE("Medicine", ChartGroup.MAIN, true),
    /** Subcategories: Medical Equipment, Rescue Gear, Tools, Emergency Equipment. */
    EQUIPMENT("Equipment", ChartGroup.MAIN, false),
    SHELTER_MATERIALS("Shelter Materials", ChartGroup.OTHERS, false),
    CLOTHING("Clothing", ChartGroup.OTHERS, false),
    HYGIENE_SUPPLIES("Hygiene Supplies", ChartGroup.OTHERS, false),

    /** Legacy: split into FOOD or BEVERAGES. */
    @Deprecated
    FOOD_AND_WATER("Legacy Food & Water", ChartGroup.MAIN, true),
    /** Legacy: becomes MEDICINE, or EQUIPMENT / Medical Equipment. */
    @Deprecated
    MEDICAL("Legacy Medical Supplies", ChartGroup.MAIN, false),
    /** Legacy: becomes EQUIPMENT / Medical Equipment. */
    @Deprecated
    MEDICAL_EQUIPMENT("Legacy Medical Equipment", ChartGroup.MAIN, false),
    /** Legacy: becomes EQUIPMENT / Rescue Gear. */
    @Deprecated
    RESCUE_GEAR("Legacy Rescue Gear", ChartGroup.MAIN, false),
    /** Legacy: becomes EQUIPMENT / Tools. */
    @Deprecated
    TOOLS("Legacy Tools", ChartGroup.MAIN, false),
    /** Legacy: becomes EQUIPMENT / Emergency Equipment. */
    @Deprecated
    EMERGENCY_EQUIPMENT("Legacy Emergency Equipment", ChartGroup.MAIN, false),
    /** Legacy: "Others" is a chart group, not a category. Migrated by keywords. */
    @Deprecated
    OTHERS("Legacy Others", ChartGroup.OTHERS, false);

    /** Dashboard stock distribution grouping. */
    public enum ChartGroup { MAIN, OTHERS }

    private final String displayName;
    private final ChartGroup chartGroup;
    private final boolean requiresExpiration;

    ItemCategory(String displayName, ChartGroup chartGroup, boolean requiresExpiration) {
        this.displayName = displayName;
        this.chartGroup = chartGroup;
        this.requiresExpiration = requiresExpiration;
    }

    public String getDisplayName() {
        return displayName;
    }

    public ChartGroup getChartGroup() {
        return chartGroup;
    }

    /** Food, Beverages and Medicine spoil: received stock needs an expiration date. */
    public boolean requiresExpiration() {
        return requiresExpiration;
    }

    /** True for values kept only so old rows load; they are migrated at startup. */
    public boolean isLegacy() {
        return ordinal() > HYGIENE_SUPPLIES.ordinal();
    }
}
