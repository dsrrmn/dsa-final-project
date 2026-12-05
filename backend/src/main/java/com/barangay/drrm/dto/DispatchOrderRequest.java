package com.barangay.drrm.dto;

public class DispatchOrderRequest {

    private Long itemId;
    private String sku;
    private Integer quantity;
    private String destinationCenter;
    private String remarks;

    public DispatchOrderRequest() {
    }

    public Long getItemId() {
        return itemId;
    }

    public void setItemId(Long itemId) {
        this.itemId = itemId;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public String getDestinationCenter() {
        return destinationCenter;
    }

    public void setDestinationCenter(String destinationCenter) {
        this.destinationCenter = destinationCenter;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }
}
