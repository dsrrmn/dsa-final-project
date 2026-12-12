package com.barangay.drrm.dto;

import com.barangay.drrm.model.ItemCategory;
import java.time.LocalDate;
import java.math.BigDecimal;

public class ItemCreateRequest {

    private String sku;
    private String name;
    private ItemCategory category;
    private Integer quantity;
    private String unit;
    private Integer lowStockThreshold;
    private LocalDate expirationDate;
    private String supplier;
    private String subcategory;
    private String productType;
    private String productVariant;
    private String brand;
    private BigDecimal packageSize;
    private String packageSizeUnit;
    private Integer maximumStock;

    public ItemCreateRequest() {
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
    }

    public LocalDate getExpirationDate() {
        return expirationDate;
    }

    public void setExpirationDate(LocalDate expirationDate) {
        this.expirationDate = expirationDate;
    }

    public String getSupplier() {
        return supplier;
    }

    public void setSupplier(String supplier) {
        this.supplier = supplier;
    }

    public String getSubcategory() { return subcategory; }
    public void setSubcategory(String subcategory) { this.subcategory = subcategory; }
    public String getProductType() { return productType; }
    public void setProductType(String productType) { this.productType = productType; }
    public String getProductVariant() { return productVariant; }
    public void setProductVariant(String productVariant) { this.productVariant = productVariant; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public BigDecimal getPackageSize() { return packageSize; }
    public void setPackageSize(BigDecimal packageSize) { this.packageSize = packageSize; }
    public String getPackageSizeUnit() { return packageSizeUnit; }
    public void setPackageSizeUnit(String packageSizeUnit) { this.packageSizeUnit = packageSizeUnit; }
    public Integer getMaximumStock() { return maximumStock; }
    public void setMaximumStock(Integer maximumStock) { this.maximumStock = maximumStock; }

    // Packaging fields (see catalog.CategorySchema): which ones are required depends on category + unit.
    private String containerType;
    private Integer unitsPerContainer;
    private Integer piecesPerUnit;
    /** Clothing size, e.g. "M". */
    private String size;
    private BigDecimal widthMeters;
    private BigDecimal lengthMeters;

    public String getContainerType() { return containerType; }
    public void setContainerType(String containerType) { this.containerType = containerType; }
    public Integer getUnitsPerContainer() { return unitsPerContainer; }
    public void setUnitsPerContainer(Integer unitsPerContainer) { this.unitsPerContainer = unitsPerContainer; }
    public Integer getPiecesPerUnit() { return piecesPerUnit; }
    public void setPiecesPerUnit(Integer piecesPerUnit) { this.piecesPerUnit = piecesPerUnit; }
    public String getSize() { return size; }
    public void setSize(String size) { this.size = size; }
    public BigDecimal getWidthMeters() { return widthMeters; }
    public void setWidthMeters(BigDecimal widthMeters) { this.widthMeters = widthMeters; }
    public BigDecimal getLengthMeters() { return lengthMeters; }
    public void setLengthMeters(BigDecimal lengthMeters) { this.lengthMeters = lengthMeters; }

    /** Unit of the quantity in this request: BASE_UNIT (default) or CONTAINER (multiplied by unitsPerContainer). */
    private QuantityUnit quantityUnit;

    public QuantityUnit getQuantityUnit() { return quantityUnit; }
    public void setQuantityUnit(QuantityUnit quantityUnit) { this.quantityUnit = quantityUnit; }
}
