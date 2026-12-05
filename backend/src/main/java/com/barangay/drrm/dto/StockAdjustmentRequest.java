package com.barangay.drrm.dto;

import com.barangay.drrm.model.TransactionType;

public class StockAdjustmentRequest {

    private Integer adjustmentQuantity;
    private TransactionType transactionType;
    private String remarks;
    private String sourceSubsystem;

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
}
