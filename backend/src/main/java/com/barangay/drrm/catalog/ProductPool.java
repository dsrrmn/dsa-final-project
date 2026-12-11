package com.barangay.drrm.catalog;

import com.barangay.drrm.model.InventoryItem;

import java.math.BigDecimal;
import java.util.Locale;
import java.util.StringJoiner;

/**
 * Groups brands of the same product for bundling: when picking bundle components, all brands of
 * e.g. "Corned Beef, Regular, 150 g can" count as one product, and assembling a bundle deducts from
 * the lots closest to expiry across those brands.
 *
 * <p>A pool is every classification and packaging field except brand, supplier, the free-text item
 * name and the outer container (a case of 24 and a box of 48 still hold the same 150 g can).
 * Only categories with a Brand level (Food, Beverages, Medicine, Hygiene Supplies) pool brands;
 * in the others the product is the item name plus its spec. Supplier and expiry never count: each
 * supply is its own catalogue row, and all supplies of a product share one pool. The pool is also
 * the product for low stock (one threshold and one unexpired total per pool).
 * Items still missing required fields (created before the category schema) are their own pool too.
 */
public final class ProductPool {

    private ProductPool() { }

    public static String keyOf(InventoryItem item) {
        if (!ItemSpecValidator.check(item).isEmpty()) return "item:" + item.getId();
        boolean poolsBrands = CategorySchema.of(item.getCategory())
                .flatMap(schema -> schema.level(CategorySchema.LevelField.BRAND)).isPresent();
        if (!poolsBrands) {
            // No brand level: items are told apart by name, so the product is the name plus its spec.
            // Supplies of the same item from different suppliers still share the product.
            return new StringJoiner("|").add(item.getCategory().name())
                    .add(text(item.getName()))
                    .add(text(item.getSubcategory()))
                    .add(text(item.getProductType()))
                    .add(text(CategorySchema.normalizeUnit(item.getUnit())))
                    .add(number(item.getPackageSize()))
                    .add(text(item.getPackageSizeUnit()))
                    .add(item.getPiecesPerUnit() == null ? "" : item.getPiecesPerUnit().toString())
                    .add(text(item.getItemSize()))
                    .add(number(item.getWidthMeters()))
                    .add(number(item.getLengthMeters()))
                    .toString();
        }

        StringJoiner key = new StringJoiner("|");
        key.add(item.getCategory().name())
                .add(text(item.getSubcategory()))
                .add(text(item.getProductType()))
                .add(text(item.getProductVariant()))
                .add(text(CategorySchema.normalizeUnit(item.getUnit())))
                .add(number(item.getPackageSize()))
                .add(text(item.getPackageSizeUnit()))
                .add(item.getPiecesPerUnit() == null ? "" : item.getPiecesPerUnit().toString());
        return key.toString();
    }

    /** Display name of the pool, e.g. "Corned Beef Regular 150 g (can)"; brand-free. */
    public static String labelOf(InventoryItem item) {
        if (keyOf(item).startsWith("item:")) return item.getName();
        boolean poolsBrands = CategorySchema.of(item.getCategory())
                .flatMap(schema -> schema.level(CategorySchema.LevelField.BRAND)).isPresent();
        if (!poolsBrands) {
            StringBuilder named = new StringBuilder(item.getName());
            if (item.getItemSize() != null) named.append(" (").append(item.getItemSize()).append(')');
            if (item.getWidthMeters() != null && item.getLengthMeters() != null) {
                named.append(' ').append(number(item.getWidthMeters())).append(" x ")
                        .append(number(item.getLengthMeters())).append(" m");
            }
            if (item.getPackageSize() != null) {
                named.append(' ').append(number(item.getPackageSize())).append(' ').append(item.getPackageSizeUnit());
            }
            return named.toString();
        }
        StringBuilder label = new StringBuilder(item.getProductType() != null ? item.getProductType() : item.getSubcategory());
        if (item.getCategory() == com.barangay.drrm.model.ItemCategory.MEDICINE && item.getSubcategory() != null) {
            label.append(' ').append(item.getSubcategory());
        }
        if (item.getProductVariant() != null) label.append(' ').append(item.getProductVariant());
        if (item.getPackageSize() != null) {
            label.append(' ').append(number(item.getPackageSize())).append(' ').append(item.getPackageSizeUnit());
        }
        if (item.getPiecesPerUnit() != null) label.append(' ').append(item.getPiecesPerUnit()).append(" pcs");
        return label.append(" (").append(item.getUnit()).append(')').toString();
    }

    private static String text(String value) {
        return value == null ? "" : value.trim().toLowerCase(Locale.ROOT);
    }

    private static String number(BigDecimal value) {
        return value == null ? "" : value.stripTrailingZeros().toPlainString();
    }
}
