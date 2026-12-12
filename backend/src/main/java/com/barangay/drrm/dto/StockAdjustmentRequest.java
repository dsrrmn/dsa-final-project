package com.barangay.drrm.dto;

import com.barangay.drrm.model.TransactionType;
import java.time.LocalDate;

public class StockAdjustmentRequest {

    private Integer adjustmentQuantity;
    private TransactionType transactionType;
    private String remarks;
    private String sourceSubsystem;
    /** Ignored: added stock keeps the row's expiry (change it through Edit). Kept so existing clients do not fail. */
    private LocalDate expirationDate;

    public StockAdjustmentRequest() {
    }

    public Integer getAdjustmentQuantity() {
        return adjustmentQuantity;
    }

    public void setAdjustmentQuantity(Integer adjustmentQuantity) {
        this.adjustmentQuantity = adjustmentQuantity;
    }

    public TransactionType getTransactionType() {
        return transactionType;
    }

    public void setTransactionType(TransactionType transactionType) {
        this.transactionType = transactionType;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public String getSourceSubsystem() {
        return sourceSubsystem;
    }

    public void setSourceSubsystem(String sourceSubsystem) {
        this.sourceSubsystem = sourceSubsystem;
    }
    public LocalDate getExpirationDate() { return expirationDate; }
    public void setExpirationDate(LocalDate expirationDate) { this.expirationDate = expirationDate; }

    /** Unit of the quantity in this request: BASE_UNIT (default) or CONTAINER (multiplied by unitsPerContainer). */
    private QuantityUnit quantityUnit;

    public QuantityUnit getQuantityUnit() { return quantityUnit; }
    public void setQuantityUnit(QuantityUnit quantityUnit) { this.quantityUnit = quantityUnit; }
}
