package com.barangay.drrm.service;

import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemCategory;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class SponsorCategoriesTest {

    private static String of(ItemCategory category, String subcategory) {
        InventoryItem item = new InventoryItem();
        item.setCategory(category);
        item.setSubcategory(subcategory);
        return SponsorCategories.fromInventory(item);
    }

    @Test
    void followsInventoryCategory() {
        assertEquals("BEVERAGES", of(ItemCategory.BEVERAGES, null));
        assertEquals("MEDICAL", of(ItemCategory.EQUIPMENT, "Medical Equipment"));
        assertEquals("RESCUE_GEAR", of(ItemCategory.EQUIPMENT, "Rescue Gear"));
        assertEquals("OTHERS", of(ItemCategory.EQUIPMENT, null));
        assertEquals("OTHERS", of(ItemCategory.CLOTHING, null));
    }
}
