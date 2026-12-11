package com.barangay.drrm.dto;

public class DashboardSummaryResponse {

    private long totalItems;
    private long totalStockQuantity;
    private long availableCount;
    private long lowStockCount;
    private long restockNeededCount;
    private long outOfStockCount;
    private long expiredCount;
    private long expiringSoonCount;
    private long readyBundlesCount;

    public DashboardSummaryResponse() {
    }

    public long getTotalItems() {
        return totalItems;
    }

    public void setTotalItems(long totalItems) {
        this.totalItems = totalItems;
    }

    public long getTotalStockQuantity() {
        return totalStockQuantity;
    }

    public void setTotalStockQuantity(long totalStockQuantity) {
        this.totalStockQuantity = totalStockQuantity;
    }

    public long getAvailableCount() {
        return availableCount;
    }

    public void setAvailableCount(long availableCount) {
        this.availableCount = availableCount;
    }

    public long getLowStockCount() {
        return lowStockCount;
    }

    public void setLowStockCount(long lowStockCount) {
        this.lowStockCount = lowStockCount;
    }

    public long getRestockNeededCount() {
        return restockNeededCount;
    }

    public void setRestockNeededCount(long restockNeededCount) {
        this.restockNeededCount = restockNeededCount;
    }

    public long getOutOfStockCount() {
        return outOfStockCount;
    }

    public void setOutOfStockCount(long outOfStockCount) {
        this.outOfStockCount = outOfStockCount;
    }

    public long getExpiredCount() {
        return expiredCount;
    }

    public void setExpiredCount(long expiredCount) {
        this.expiredCount = expiredCount;
    }

    public long getExpiringSoonCount() {
        return expiringSoonCount;
    }

    public void setExpiringSoonCount(long expiringSoonCount) {
        this.expiringSoonCount = expiringSoonCount;
    }

    public long getReadyBundlesCount() {
        return readyBundlesCount;
    }

    public void setReadyBundlesCount(long readyBundlesCount) {
        this.readyBundlesCount = readyBundlesCount;
    }
}
