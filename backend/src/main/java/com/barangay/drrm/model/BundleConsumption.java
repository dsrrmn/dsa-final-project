package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

import java.time.LocalDate;

/**
 * Stock that assembled bundles took from one item, per expiration date. A bundle line pools every
 * brand of a product, so this records which brand (item) and which expiry the units came from:
 * when a bundle is edited or deleted, the units go back to that item with that expiry.
 */
@Entity
@Table(name = "bundle_consumptions", indexes = @Index(name = "idx_bundle_consumption_bundle", columnList = "bundle_id"))
public class BundleConsumption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bundle_id", nullable = false)
    private Long bundleId;

    /** The bundle line's item (BundleItem.item), identifying the line the units were used for. */
    @Column(name = "component_item_id", nullable = false)
    private Long componentItemId;

    /** The item (brand) the units were taken from. */
    @Column(name = "source_item_id", nullable = false)
    private Long sourceItemId;

    @Column(name = "expiration_date")
    private LocalDate expirationDate;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;

    public BundleConsumption() { }

    public BundleConsumption(Long bundleId, Long componentItemId, Long sourceItemId, LocalDate expirationDate, Integer quantity) {
        this.bundleId = bundleId;
        this.componentItemId = componentItemId;
        this.sourceItemId = sourceItemId;
        this.expirationDate = expirationDate;
        this.quantity = quantity;
    }

    public Long getId() { return id; }
    public Long getBundleId() { return bundleId; }
    public Long getComponentItemId() { return componentItemId; }
    public Long getSourceItemId() { return sourceItemId; }
    public LocalDate getExpirationDate() { return expirationDate; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
}
