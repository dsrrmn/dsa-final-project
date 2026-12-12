package com.barangay.drrm.dto;

import java.util.List;

public class BundleCreateRequest {

    private String bundleCode;
    private String name;
    private String description;
    private List<BundleItemRequest> items;
    /** Number of kits to assemble immediately when creating the bundle (optional, defaults to 0). */
    private Integer quantity;

    public static class BundleItemRequest {
        private Long itemId;
        private Integer quantityRequired;

        public BundleItemRequest() {
        }

        public Long getItemId() {
            return itemId;
        }

        public void setItemId(Long itemId) {
            this.itemId = itemId;
        }

        public Integer getQuantityRequired() {
            return quantityRequired;
        }

        public void setQuantityRequired(Integer quantityRequired) {
            this.quantityRequired = quantityRequired;
        }
    }

    public BundleCreateRequest() {
    }

    public String getBundleCode() {
        return bundleCode;
    }

    public void setBundleCode(String bundleCode) {
        this.bundleCode = bundleCode;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public List<BundleItemRequest> getItems() {
        return items;
    }

    public void setItems(List<BundleItemRequest> items) {
        this.items = items;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }
}
