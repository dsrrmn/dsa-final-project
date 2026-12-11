package com.barangay.drrm.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bundles")
public class Bundle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "bundle_code", nullable = false, unique = true, length = 64)
    private String bundleCode;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @org.hibernate.annotations.BatchSize(size = 200)
    @JsonManagedReference
    @OneToMany(mappedBy = "bundle", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BundleItem> items = new ArrayList<>();

    /** Number of kits already assembled and available for deployment. */
    @Column(name = "assembled_count", nullable = false, columnDefinition = "integer default 0")
    private Integer assembledCount = 0;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    /** Set when the bundle is archived (kept for Recover); null while it is active. */
    @Column(name = "archived_at")
    private OffsetDateTime archivedAt;

    public OffsetDateTime getArchivedAt() { return archivedAt; }
    public void setArchivedAt(OffsetDateTime archivedAt) { this.archivedAt = archivedAt; }
    public boolean isArchived() { return archivedAt != null; }

    public Bundle() {
    }

    public Bundle(String bundleCode, String name, String description) {
        this.bundleCode = bundleCode;
        this.name = name;
        this.description = description;
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = OffsetDateTime.now();
    }

    public void addItem(BundleItem item) {
        items.add(item);
        item.setBundle(this);
    }

    public void removeItem(BundleItem item) {
        items.remove(item);
        item.setBundle(null);
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public List<BundleItem> getItems() {
        return items;
    }

    public void setItems(List<BundleItem> items) {
        this.items = items;
    }

    public int getAssembledCount() {
        return assembledCount == null ? 0 : assembledCount;
    }

    public void setAssembledCount(Integer assembledCount) {
        this.assembledCount = assembledCount;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }
}
