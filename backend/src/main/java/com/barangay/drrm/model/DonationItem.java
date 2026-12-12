package com.barangay.drrm.model;

import jakarta.persistence.*;

/** One donated item of a sponsor, e.g. "Potable Drinking Water (6L Gallons)", 350 gallons. Plain getters/setters, no Lombok. */
@Entity
@Table(name = "donation_items")
public class DonationItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;        // "Potable Drinking Water (6L Gallons)"

    private String category;    // FOOD, WATER, MEDICAL, SHELTER, HYGIENE

    @Column(nullable = false)
    private Integer quantity;   // 350

    private String unit;        // "gallons", "kits", "packs"

    /** The Inventory item (inventory_items.id) this donation is counted in. Null = not linked yet. */
    @Column(name = "inventory_item_id")
    private Long inventoryItemId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "sponsor_id")
    private Sponsor sponsor;

    public DonationItem() {
    }

    public DonationItem(String name, String category, Integer quantity, String unit) {
        this.name = name;
        this.category = category;
        this.quantity = quantity;
        this.unit = unit;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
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

    public Long getInventoryItemId() {
        return inventoryItemId;
    }

    public void setInventoryItemId(Long inventoryItemId) {
        this.inventoryItemId = inventoryItemId;
    }

    public Sponsor getSponsor() {
        return sponsor;
    }

    public void setSponsor(Sponsor sponsor) {
        this.sponsor = sponsor;
    }
}
