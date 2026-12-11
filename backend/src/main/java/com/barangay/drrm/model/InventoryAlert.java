package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;

/**
 * An inventory alert for the mayor (out of stock, low stock, expired or expiring supplies).
 * One alert stays open per subject and type until the condition clears (resolvedAt), so the
 * mayor is told once, not on every check. sentAt is set when a notifier delivered it.
 */
@Entity
@Table(name = "inventory_alerts", indexes = {
        @Index(name = "idx_inventory_alerts_open", columnList = "subject_key, alert_type, resolved_at")
})
public class InventoryAlert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "alert_type", nullable = false, length = 32)
    private InventoryAlertType alertType;

    /** What the alert is about: "product:<pool key>" for stock levels, "item:<id>" for expiry. */
    @Column(name = "subject_key", nullable = false, length = 512)
    private String subjectKey;

    /** Readable name, e.g. "Corned Beef Regular 150 g (can)". */
    @Column(name = "subject_name", nullable = false, length = 255)
    private String subjectName;

    /** A row of the product or the expiring supply, for links back to the item. */
    @Column(name = "item_id")
    private Long itemId;

    /** Usable stock (or expiring quantity) when the alert was raised. */
    @Column(name = "quantity")
    private Integer quantity;

    @Column(name = "unit", length = 64)
    private String unit;

    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    /** Who it is for (drrm.alerts.recipient), e.g. "Mayor". */
    @Column(name = "recipient", nullable = false, length = 255)
    private String recipient;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    /** When a notifier delivered it; null while not yet sent (or no notifier could send it). */
    @Column(name = "sent_at")
    private OffsetDateTime sentAt;

    /** When someone marked it as seen. */
    @Column(name = "acknowledged_at")
    private OffsetDateTime acknowledgedAt;

    /** When the condition cleared (restocked, archived, no longer expiring); null while open. */
    @Column(name = "resolved_at")
    private OffsetDateTime resolvedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = OffsetDateTime.now();
    }

    public boolean isOpen() {
        return resolvedAt == null;
    }

    public Long getId() { return id; }
    public InventoryAlertType getAlertType() { return alertType; }
    public void setAlertType(InventoryAlertType alertType) { this.alertType = alertType; }
    public String getAlertLabel() { return alertType == null ? null : alertType.getLabel(); }
    public String getSubjectKey() { return subjectKey; }
    public void setSubjectKey(String subjectKey) { this.subjectKey = subjectKey; }
    public String getSubjectName() { return subjectName; }
    public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
    public Long getItemId() { return itemId; }
    public void setItemId(Long itemId) { this.itemId = itemId; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getRecipient() { return recipient; }
    public void setRecipient(String recipient) { this.recipient = recipient; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public OffsetDateTime getSentAt() { return sentAt; }
    public void setSentAt(OffsetDateTime sentAt) { this.sentAt = sentAt; }
    public OffsetDateTime getAcknowledgedAt() { return acknowledgedAt; }
    public void setAcknowledgedAt(OffsetDateTime acknowledgedAt) { this.acknowledgedAt = acknowledgedAt; }
    public OffsetDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(OffsetDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
}
