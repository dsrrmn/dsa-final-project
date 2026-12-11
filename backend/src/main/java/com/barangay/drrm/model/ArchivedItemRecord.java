package com.barangay.drrm.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

/**
 * Archive table: a full copy of an item's fields at the moment it was archived.
 *
 * <p>The item row itself stays in inventory_items (flagged deleted) because stock lots, bundle
 * lines and the transaction log still point to it; this table keeps the complete archived record
 * and when it was archived or restored. Each archive adds a new row, so an item archived twice
 * has two records.
 */
@Entity
@Table(name = "deleted_inventory_items", indexes = @Index(name = "idx_deleted_inventory_item_id", columnList = "original_item_id"))
public class ArchivedItemRecord {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "original_item_id", nullable = false)
    private Long originalItemId;
    @Column(nullable = false, length = 64)
    private String sku;
    @Column(nullable = false, length = 255)
    private String name;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 64)
    private ItemCategory category;
    @Column(length = 255)
    private String subcategory;
    @Column(name = "product_type", length = 255)
    private String productType;
    @Column(name = "product_variant", length = 255)
    private String productVariant;
    @Column(length = 255)
    private String brand;
    @Column(nullable = false)
    private Integer quantity;
    @Column(length = 32)
    private String unit;
    @Column(name = "container_type", length = 32)
    private String containerType;
    @Column(name = "units_per_container")
    private Integer unitsPerContainer;
    @Column(name = "package_size", precision = 14, scale = 3)
    private BigDecimal packageSize;
    @Column(name = "package_size_unit", length = 32)
    private String packageSizeUnit;
    @Column(name = "pieces_per_unit")
    private Integer piecesPerUnit;
    @Column(name = "item_size", length = 32)
    private String itemSize;
    @Column(name = "width_meters", precision = 10, scale = 2)
    private BigDecimal widthMeters;
    @Column(name = "length_meters", precision = 10, scale = 2)
    private BigDecimal lengthMeters;
    @Column(name = "low_stock_threshold")
    private Integer lowStockThreshold;
    @Column(name = "maximum_stock")
    private Integer maximumStock;
    @Column(name = "expiration_date")
    private LocalDate expirationDate;
    @Column(length = 255)
    private String supplier;
    /** Status the item had just before it was archived. */
    @Enumerated(EnumType.STRING) @Column(name = "status_before_archive", length = 32)
    private ItemStatus statusBeforeArchive;
    /** When the item was first added to inventory. */
    @Column(name = "item_created_at")
    private OffsetDateTime itemCreatedAt;
    @Column(name = "archived_at", nullable = false)
    private OffsetDateTime archivedAt;
    @Column(name = "restored_at")
    private OffsetDateTime restoredAt;

    protected ArchivedItemRecord() { }

    public ArchivedItemRecord(InventoryItem item) {
        this.originalItemId = item.getId(); this.sku = item.getSku(); this.name = item.getName();
        this.category = item.getCategory(); this.subcategory = item.getSubcategory();
        this.productType = item.getProductType(); this.productVariant = item.getProductVariant();
        this.brand = item.getBrand(); this.quantity = item.getQuantity(); this.unit = item.getUnit();
        this.containerType = item.getContainerType(); this.unitsPerContainer = item.getUnitsPerContainer();
        this.packageSize = item.getPackageSize(); this.packageSizeUnit = item.getPackageSizeUnit();
        this.piecesPerUnit = item.getPiecesPerUnit(); this.itemSize = item.getItemSize();
        this.widthMeters = item.getWidthMeters(); this.lengthMeters = item.getLengthMeters();
        this.lowStockThreshold = item.getLowStockThreshold(); this.maximumStock = item.getMaximumStock();
        this.expirationDate = item.getExpirationDate(); this.supplier = item.getSupplier();
        this.statusBeforeArchive = item.getStatus(); this.itemCreatedAt = item.getCreatedAt();
        this.archivedAt = OffsetDateTime.now();
    }

    public void markRestored() { this.restoredAt = OffsetDateTime.now(); }

    public Long getId() { return id; }
    public Long getOriginalItemId() { return originalItemId; }
    public String getSku() { return sku; }
    public String getName() { return name; }
    public ItemCategory getCategory() { return category; }
    public String getSubcategory() { return subcategory; }
    public String getProductType() { return productType; }
    public String getProductVariant() { return productVariant; }
    public String getBrand() { return brand; }
    public Integer getQuantity() { return quantity; }
    public String getUnit() { return unit; }
    public String getContainerType() { return containerType; }
    public Integer getUnitsPerContainer() { return unitsPerContainer; }
    public BigDecimal getPackageSize() { return packageSize; }
    public String getPackageSizeUnit() { return packageSizeUnit; }
    public Integer getPiecesPerUnit() { return piecesPerUnit; }
    public String getItemSize() { return itemSize; }
    public BigDecimal getWidthMeters() { return widthMeters; }
    public BigDecimal getLengthMeters() { return lengthMeters; }
    public Integer getLowStockThreshold() { return lowStockThreshold; }
    public Integer getMaximumStock() { return maximumStock; }
    public LocalDate getExpirationDate() { return expirationDate; }
    public String getSupplier() { return supplier; }
    public ItemStatus getStatusBeforeArchive() { return statusBeforeArchive; }
    public OffsetDateTime getItemCreatedAt() { return itemCreatedAt; }
    public OffsetDateTime getArchivedAt() { return archivedAt; }
    public OffsetDateTime getRestoredAt() { return restoredAt; }
}
