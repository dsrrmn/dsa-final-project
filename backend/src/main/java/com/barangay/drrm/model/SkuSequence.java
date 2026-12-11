package com.barangay.drrm.model;

import jakarta.persistence.*;

@Entity
@Table(name = "inventory_sku_sequence")
public class SkuSequence {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    public Long getId() { return id; }
}
