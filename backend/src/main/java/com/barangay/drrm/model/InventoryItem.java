package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.OneToMany;
import jakarta.persistence.CascadeType;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import java.util.ArrayList;
import java.util.List;
import java.time.LocalDate;
import java.time.OffsetDateTime;

@Entity
@Table(name = "inventory_items")
public class InventoryItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "sku", nullable = false, unique = true, length = 64)
    private String sku;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "product_type", length = 255)
    private String productType;

    @Column(name = "subcategory", length = 255)
    private String subcategory;

    @Column(name = "product_variant", length = 255)
    private String productVariant;

    @Column(name = "brand", length = 255)
    private String brand;

    @Column(name = "package_size", precision = 14, scale = 3)
    private java.math.BigDecimal packageSize;

    @Column(name = "package_size_unit", length = 32)
    private String packageSizeUnit;

    @Column(name = "maximum_stock")
    private Integer maximumStock;

    /*
     * Packaging (see catalog.CategorySchema). Stock (quantity) is always counted in the base unit
     * held in `unit`; packageSize/packageSizeUnit hold the content per base unit (e.g. 150 g, 500 ml,
     * 500 mg, 50 m). Which of these are required depends on the category and base unit.
     */

    /** Outer container of the base units, e.g. "box" or "case". */
    @Column(name = "container_type", length = 32)
    private String containerType;

    /** Base units per container, e.g. 50 bottles per case. */
    @Column(name = "units_per_container")
    private Integer unitsPerContainer;

    /** Pieces inside one base unit, e.g. 8 pads per pack, 12 pieces per set. */
    @Column(name = "pieces_per_unit")
    private Integer piecesPerUnit;

    /** Clothing size, e.g. "M". */
    @Column(name = "item_size", length = 32)
    private String itemSize;

    /** Shelter material dimensions in meters, e.g. a 4 x 6 m tarpaulin. */
    @Column(name = "width_meters", precision = 10, scale = 2)
    private java.math.BigDecimal widthMeters;

    @Column(name = "length_meters", precision = 10, scale = 2)
    private java.math.BigDecimal lengthMeters;

    @Column(name = "is_deleted", nullable = false, columnDefinition = "boolean default false")
    private boolean deleted;

    @Column(name = "deleted_at")
    private OffsetDateTime deletedAt;

    // Load the lots of many items in one query instead of one query per item (each round trip goes to the hosted DB).
    @org.hibernate.annotations.BatchSize(size = 200)
    @JsonManagedReference("inventory-stock-lots")
    @OneToMany(mappedBy = "item", cascade = CascadeType.ALL, orphanRemoval = true, fetch = jakarta.persistence.FetchType.EAGER)
    private List<StockLot> stockLots = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false, length = 64)
    private ItemCategory category;

    @Column(name = "quantity", nullable = false)
    private Integer quantity = 0;

    @Column(name = "unit", nullable = false, length = 32)
    private String unit = "pcs";

    @Column(name = "low_stock_threshold", nullable = false)
    private Integer lowStockThreshold = 10;

    @Column(name = "expiration_date")
    private LocalDate expirationDate;

    /** Who supplied or donated this row's stock, e.g. "DSWD". Each supply is its own row. */
    @Column(name = "supplier", length = 255)
    private String supplier;

    /**
     * Unexpired stock of the whole product: this row plus every other active row of the same
     * product (same name, classification, brand and packaging; any supplier or expiry). Status
     * thresholds compare this total, so a small supply is not flagged low while the product has
     * plenty. Maintained by InventoryService#refreshProductStock; null = use this row alone.
     */
    @Column(name = "product_usable_stock")
    private Integer productUsableStock;

    @Convert(converter = ItemStatusConverter.class)
    @Column(name = "status", nullable = false, length = 32)
    private ItemStatus status = ItemStatus.AVAILABLE;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public InventoryItem() {
    }

    public InventoryItem(String sku, String name, ItemCategory category, Integer quantity,
                         String unit, Integer lowStockThreshold, LocalDate expirationDate, String supplier) {
        this.sku = sku;
        this.name = name;
        this.category = category;
        this.quantity = (quantity != null) ? quantity : 0;
        this.unit = (unit != null && !unit.isBlank()) ? unit : "pcs";
        this.lowStockThreshold = (lowStockThreshold != null) ? lowStockThreshold : 10;
        this.expirationDate = expirationDate;
        this.supplier = supplier;
        this.recalculateStatus();
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = OffsetDateTime.now();
        this.updatedAt = OffsetDateTime.now();
        recalculateStatus();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
        recalculateStatus();
    }

    public void recalculateStatus() {
        this.status = statusWith(productUsableStock, lowStockThreshold);
    }

    /**
     * The status this row would have with the given product total and threshold, without changing
     * the row. Out of Stock and Expired are about this row; Low Stock / Restock Needed compare the
     * product's unexpired total (null = this row alone).
     */
    public ItemStatus statusWith(Integer productTotal, Integer threshold) {
        if (deleted) return ItemStatus.ARCHIVED;
        LocalDate today = LocalDate.now();
        int usable = productTotal != null ? productTotal : usableQuantity();
        if (expirationDate != null && !expirationDate.isAfter(today)) return ItemStatus.EXPIRED;
        if (usableQuantity() <= 0) return ItemStatus.OUT_OF_STOCK;
        return productStatus(usable, threshold);
    }

    /** Status of a whole product from its unexpired total: Out of Stock, Restock Needed, Low Stock or Available. */
    public static ItemStatus productStatus(int usableTotal, Integer threshold) {
        if (usableTotal <= 0) return ItemStatus.OUT_OF_STOCK;
        if (threshold != null && threshold > 0 && usableTotal <= Math.max(1, threshold / 2)) return ItemStatus.RESTOCK_NEEDED;
        if (threshold != null && threshold > 0 && usableTotal <= threshold) return ItemStatus.LOW_STOCK;
        return ItemStatus.AVAILABLE;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getName() {
        return name;
    }

    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }
    public String getProductVariant() { return productVariant; }
    public void setProductVariant(String productVariant) { this.productVariant = productVariant; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public java.math.BigDecimal getPackageSize() { return packageSize; }
    public void setPackageSize(java.math.BigDecimal packageSize) { this.packageSize = packageSize; }
    public String getPackageSizeUnit() { return packageSizeUnit; }
    public void setPackageSizeUnit(String packageSizeUnit) { this.packageSizeUnit = packageSizeUnit; }
    public Integer getMaximumStock() { return maximumStock; }
    public void setMaximumStock(Integer maximumStock) { this.maximumStock = maximumStock; }
    public String getContainerType() { return containerType; }
    public void setContainerType(String containerType) { this.containerType = containerType; }
    public Integer getUnitsPerContainer() { return unitsPerContainer; }
    public void setUnitsPerContainer(Integer unitsPerContainer) { this.unitsPerContainer = unitsPerContainer; }
    public Integer getPiecesPerUnit() { return piecesPerUnit; }
    public void setPiecesPerUnit(Integer piecesPerUnit) { this.piecesPerUnit = piecesPerUnit; }
    public String getItemSize() { return itemSize; }
    public void setItemSize(String itemSize) { this.itemSize = itemSize; }
    public java.math.BigDecimal getWidthMeters() { return widthMeters; }
    public void setWidthMeters(java.math.BigDecimal widthMeters) { this.widthMeters = widthMeters; }
    public java.math.BigDecimal getLengthMeters() { return lengthMeters; }
    public void setLengthMeters(java.math.BigDecimal lengthMeters) { this.lengthMeters = lengthMeters; }

    /**
     * Stock in whole containers, for display such as "2,500 bottles (50 boxes)".
     * Null when the item has no container level. Serialized to JSON as fullContainers.
     */
    public Integer getFullContainers() {
        if (unitsPerContainer == null || unitsPerContainer <= 0 || quantity == null) return null;
        return quantity / unitsPerContainer;
    }

    /**
     * Stock that can still be used: the unexpired batches. Items without batches (legacy rows) use
     * quantity. Serialized to JSON as usableQuantity.
     */
    public int getUsableQuantity() { return usableQuantity(); }

    /**
     * Name shown in lists: the brand in front and the supplier beside it, so supplies of one product
     * are told apart, e.g. "Argentina Corned Beef (DSWD)". The brand is not repeated when the name
     * already contains it. Serialized to JSON as displayName. The stored name stays the plain
     * product name (used for matching, search and the product total).
     */
    public String getDisplayName() {
        String shown = name;
        if (name != null && brand != null && !brand.isBlank()
                && !name.toLowerCase().contains(brand.trim().toLowerCase())) {
            shown = brand.trim() + " " + name;
        }
        if (supplier == null || supplier.isBlank()) return shown;
        return shown + " (" + supplier.trim() + ")";
    }

    public Integer getProductUsableStock() { return productUsableStock; }
    public void setProductUsableStock(Integer productUsableStock) { this.productUsableStock = productUsableStock; }

    private int usableQuantity() {
        if (stockLots == null || stockLots.isEmpty()) return quantity == null ? 0 : Math.max(0, quantity);
        LocalDate today = LocalDate.now();
        int usable = 0;
        for (StockLot lot : stockLots) {
            if (lot.getQuantity() == null || lot.getQuantity() <= 0) continue;
            if (lot.getExpirationDate() != null && !lot.getExpirationDate().isAfter(today)) continue;
            usable += lot.getQuantity();
        }
        return usable;
    }

    /** Base units left over after the full containers, e.g. 2,510 bottles = 50 boxes + 10 bottles. */
    public Integer getUnitsOutsideContainers() {
        if (unitsPerContainer == null || unitsPerContainer <= 0 || quantity == null) return null;
        return quantity % unitsPerContainer;
    }
    public boolean isDeleted() { return deleted; }
    public OffsetDateTime getDeletedAt() { return deletedAt; }
    public void archive() { this.deleted = true; this.deletedAt = OffsetDateTime.now(); recalculateStatus(); }
    public void restore() { this.deleted = false; this.deletedAt = null; recalculateStatus(); }
    public List<StockLot> getStockLots() { return stockLots; }
    public void addStockLot(StockLot lot) { stockLots.add(lot); lot.setItem(this); }

    public void setName(String name) {
        this.name = name;
    }

    public ItemCategory getCategory() {
        return category;
    }

    public void setCategory(ItemCategory category) {
        this.category = category;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
        recalculateStatus();
    }

    public String getUnit() {
        return unit;
    }

    public void setUnit(String unit) {
        this.unit = unit;
    }

    public Integer getLowStockThreshold() {
        return lowStockThreshold;
    }

    public void setLowStockThreshold(Integer lowStockThreshold) {
        this.lowStockThreshold = lowStockThreshold;
        recalculateStatus();
    }

    public LocalDate getExpirationDate() {
        return expirationDate;
    }

    public void setExpirationDate(LocalDate expirationDate) {
        this.expirationDate = expirationDate;
        recalculateStatus();
    }

    public String getSupplier() {
        return supplier;
    }

    public void setSupplier(String supplier) {
        this.supplier = supplier;
    }

    public ItemStatus getStatus() {
        return status;
    }

    public void setStatus(ItemStatus status) {
        this.status = status;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }
}
