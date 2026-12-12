package com.barangay.drrm.util;

import com.barangay.drrm.model.InventoryItem;

import java.math.BigDecimal;
import java.util.List;
import java.util.function.Function;

/** The columns of the inventory CSV and Excel exports, in order; both exports use this list. */
public final class InventoryExportColumns {

    private InventoryExportColumns() { }

    /** numeric = written as a number cell in Excel. */
    public record Column(String header, Function<InventoryItem, Object> value, boolean numeric) { }

    public static final List<Column> ALL = List.of(
            text("ID", InventoryItem::getId, true),
            text("SKU", InventoryItem::getSku, false),
            text("Name", InventoryItem::getName, false),
            text("Category", i -> i.getCategory() != null ? i.getCategory().getDisplayName() : null, false),
            text("Type / Subcategory", InventoryItem::getSubcategory, false),
            text("Product", InventoryItem::getProductType, false),
            text("Variant", InventoryItem::getProductVariant, false),
            text("Brand", InventoryItem::getBrand, false),
            text("Quantity", InventoryItem::getQuantity, true),
            text("Unit", InventoryItem::getUnit, false),
            text("Container", InventoryItem::getContainerType, false),
            text("Units per Container", InventoryItem::getUnitsPerContainer, true),
            text("Full Containers", InventoryItem::getFullContainers, true),
            text("Content per Unit", i -> i.getPackageSize() == null ? null
                    : plain(i.getPackageSize()) + " " + i.getPackageSizeUnit(), false),
            text("Pieces per Unit", InventoryItem::getPiecesPerUnit, true),
            text("Size", InventoryItem::getItemSize, false),
            text("Width (m)", InventoryItem::getWidthMeters, true),
            text("Length (m)", InventoryItem::getLengthMeters, true),
            text("Status", i -> i.getStatus() != null ? i.getStatus().name() : null, false),
            text("Low Stock Threshold", InventoryItem::getLowStockThreshold, true),
            text("Maximum Stock", InventoryItem::getMaximumStock, true),
            text("Expiration Date", i -> i.getExpirationDate() != null ? i.getExpirationDate().toString() : null, false),
            text("Supplier", InventoryItem::getSupplier, false),
            text("Date Added", i -> i.getCreatedAt() != null ? i.getCreatedAt().toString() : null, false));

    private static Column text(String header, Function<InventoryItem, Object> value, boolean numeric) {
        return new Column(header, value, numeric);
    }

    private static String plain(BigDecimal value) {
        return value.stripTrailingZeros().toPlainString();
    }
}
