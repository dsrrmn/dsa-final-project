package com.barangay.drrm.catalog;

import com.barangay.drrm.model.ItemCategory;

import java.util.ArrayList;
import java.util.List;

/**
 * Preset dropdown values, seeded as CategoryOption rows at startup. Values the admin types through
 * "Others" are remembered next to these, so the lists grow with use.
 *
 * <p>Each preset is (category, depth, parent value, value); the parent is the value chosen at the
 * level's parentDepth in {@link CategorySchema} ("" for depth 1). Food presets follow the DSWD
 * family food pack (rice, canned goods, coffee/cereal drinks); hygiene presets follow the DSWD
 * hygiene kit (toothpaste, bath and laundry soap, shampoo, sanitary napkins).
 */
public final class CatalogPresets {

    private CatalogPresets() { }

    public record Preset(ItemCategory category, int depth, String parent, String value) { }

    public static List<Preset> all() {
        List<Preset> p = new ArrayList<>();

        // Food: Type -> Product -> Variant; Brand is listed under the Product.
        ItemCategory food = ItemCategory.FOOD;
        add(p, food, 1, "", "Canned Goods", "Rice", "Instant Noodles", "Biscuits");
        add(p, food, 2, "Canned Goods", "Corned Beef", "Meatloaf", "Sardines", "Tuna");
        add(p, food, 2, "Rice", "Well-Milled Rice", "Regular-Milled Rice");
        add(p, food, 2, "Instant Noodles", "Pancit Canton", "Noodle Soup");
        add(p, food, 2, "Biscuits", "Crackers", "Sandwich Biscuits");
        add(p, food, 3, "Corned Beef", "Regular", "Hot & Spicy");
        add(p, food, 3, "Sardines", "In Tomato Sauce", "Hot & Spicy");
        add(p, food, 3, "Tuna", "Flakes in Oil", "Flakes in Water");
        add(p, food, 3, "Meatloaf", "Regular");
        add(p, food, 4, "Corned Beef", "Argentina", "Purefoods", "CDO");
        add(p, food, 4, "Meatloaf", "Argentina", "CDO");
        add(p, food, 4, "Sardines", "Ligo", "Mega", "555");
        add(p, food, 4, "Tuna", "Century", "555");
        add(p, food, 4, "Pancit Canton", "Lucky Me!");
        add(p, food, 4, "Noodle Soup", "Lucky Me!", "Payless");

        // Beverages: Type -> Product -> Brand.
        ItemCategory bev = ItemCategory.BEVERAGES;
        add(p, bev, 1, "", "Drinking Water", "Coffee", "Powdered Drinks", "Juice", "Milk");
        add(p, bev, 2, "Drinking Water", "Purified Water", "Mineral Water", "Distilled Water");
        add(p, bev, 2, "Coffee", "3-in-1 Coffee", "Instant Coffee");
        add(p, bev, 2, "Powdered Drinks", "Chocolate Malt Drink", "Cereal Drink");
        add(p, bev, 2, "Juice", "Fruit Juice");
        add(p, bev, 2, "Milk", "Powdered Milk", "Evaporated Milk");
        add(p, bev, 3, "Purified Water", "Wilkins", "Absolute", "Nature's Spring");
        add(p, bev, 3, "Mineral Water", "Summit", "Wilkins");
        add(p, bev, 3, "3-in-1 Coffee", "Nescafé", "Great Taste", "Kopiko");
        add(p, bev, 3, "Chocolate Malt Drink", "Milo", "Ovaltine");

        // Medicine: Form -> Drug name -> Brand. Base unit tablet/capsule/bottle follows the form.
        ItemCategory med = ItemCategory.MEDICINE;
        add(p, med, 1, "", "Tablet", "Capsule", "Syrup", "Suspension");
        add(p, med, 2, "Tablet", "Paracetamol", "Ibuprofen", "Cetirizine", "Mefenamic Acid");
        add(p, med, 2, "Capsule", "Amoxicillin", "Loperamide", "Mefenamic Acid");
        add(p, med, 2, "Syrup", "Paracetamol", "Cetirizine");
        add(p, med, 2, "Suspension", "Amoxicillin");
        add(p, med, 3, "Paracetamol", "Generic", "Biogesic", "Tempra");
        add(p, med, 3, "Ibuprofen", "Generic", "Advil", "Medicol");
        add(p, med, 3, "Amoxicillin", "Generic", "Amoxil");
        add(p, med, 3, "Loperamide", "Generic", "Diatabs", "Imodium");
        add(p, med, 3, "Cetirizine", "Generic", "Virlix");
        add(p, med, 3, "Mefenamic Acid", "Generic", "Dolfenal", "Ponstan");

        // Equipment: Subcategory -> Item type.
        ItemCategory eq = ItemCategory.EQUIPMENT;
        add(p, eq, 1, "", "Medical Equipment", "Rescue Gear", "Tools", "Emergency Equipment");
        add(p, eq, 2, "Medical Equipment", "First Aid Kit", "Stretcher", "Blood Pressure Monitor", "Thermometer");
        add(p, eq, 2, "Rescue Gear", "Life Vest", "Rescue Rope", "Safety Helmet", "Rubber Boat");
        add(p, eq, 2, "Tools", "Shovel", "Hammer", "Chainsaw", "Bolo");
        add(p, eq, 2, "Emergency Equipment", "Flashlight", "Generator", "Two-Way Radio", "Megaphone");

        // Others group (chart only).
        add(p, ItemCategory.SHELTER_MATERIALS, 1, "", "Tent", "Tarpaulin", "Plastic Sheeting", "Sleeping Mat", "Blanket");
        add(p, ItemCategory.CLOTHING, 1, "", "Shirt", "Pants", "Shorts", "Underwear", "Towel", "Slippers");
        ItemCategory hyg = ItemCategory.HYGIENE_SUPPLIES;
        add(p, hyg, 1, "", "Bath Soap", "Laundry Soap", "Toothpaste", "Toothbrush", "Shampoo", "Sanitary Napkin");
        add(p, hyg, 2, "Bath Soap", "Safeguard", "Palmolive");
        add(p, hyg, 2, "Laundry Soap", "Tide", "Surf");
        add(p, hyg, 2, "Toothpaste", "Colgate", "Close-Up");
        add(p, hyg, 2, "Toothbrush", "Colgate", "Oral-B");
        add(p, hyg, 2, "Shampoo", "Sunsilk", "Palmolive");
        add(p, hyg, 2, "Sanitary Napkin", "Whisper", "Modess");
        return p;
    }

    private static void add(List<Preset> out, ItemCategory category, int depth, String parent, String... values) {
        for (String value : values) out.add(new Preset(category, depth, parent, value));
    }
}
