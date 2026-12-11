package com.barangay.drrm.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

/** A partner that donates relief goods (shown in the Sponsors carousel). Plain getters/setters, no Lombok. */
@Entity
@Table(name = "sponsors")
public class Sponsor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Short id the frontend uses to pick the logo: "dswd", "redcross", "smfoundation"
    @Column(nullable = false, unique = true)
    private String code;

    @Column(nullable = false)
    private String name;          // "Philippine Red Cross"

    private String description;   // "Philippine Red Cross - Camarines Sur Chapter"

    @OneToMany(mappedBy = "sponsor", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("id ASC")
    private List<DonationItem> items = new ArrayList<>();

    // Set when an admin uploads a logo (time in ms); the logo itself is in sponsor_logos.
    // Used in the logo URL so browsers fetch the new picture after a change. Null = no uploaded logo.
    private Long logoVersion;

    public Sponsor() {
    }

    public Sponsor(String code, String name, String description) {
        this.code = code;
        this.name = name;
        this.description = description;
    }

    public void addItem(DonationItem item) {
        item.setSponsor(this);
        items.add(item);
    }

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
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

    public Long getLogoVersion() {
        return logoVersion;
    }

    public void setLogoVersion(Long logoVersion) {
        this.logoVersion = logoVersion;
    }

    public List<DonationItem> getItems() {
        return items;
    }

    public void setItems(List<DonationItem> items) {
        this.items = items;
    }
}
