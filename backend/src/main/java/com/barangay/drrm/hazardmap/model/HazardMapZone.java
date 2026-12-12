package com.barangay.drrm.hazardmap.model;

import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;

/**
 * A mapped Safe or Danger zone with its boundary polygon.
 *
 * <p>This is a NEW table (hazard_map_zones). It is deliberately separate from the existing
 * {@code HazardZone} entity (hazard_zones), which has no geometry, so nothing existing changes.
 * The boundary is stored as a GeoJSON geometry string (Polygon or MultiPolygon, [lng, lat]).
 */
@Entity
@Table(name = "hazard_map_zones")
public class HazardMapZone {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", nullable = false, length = 150)
    private String name;

    @Convert(converter = HazardMapEnums.ZoneTypeConverter.class)
    @Column(name = "zone_type", nullable = false, length = 20)
    private ZoneType zoneType;

    /** Required for DANGER zones, null for SAFE zones. */
    @Convert(converter = HazardMapEnums.HazardTypeConverter.class)
    @Column(name = "hazard_type", length = 30)
    private HazardType hazardType;

    /** Required for DANGER zones, null for SAFE zones. */
    @Convert(converter = HazardMapEnums.RiskLevelConverter.class)
    @Column(name = "risk_level", length = 20)
    private RiskLevel riskLevel;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "geometry_geojson", nullable = false, columnDefinition = "TEXT")
    private String geometryGeoJson;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public HazardMapZone() {
    }

    @PrePersist
    protected void onCreate() {
        OffsetDateTime now = OffsetDateTime.now();
        if (this.createdAt == null) {
            this.createdAt = now;
        }
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public ZoneType getZoneType() {
        return zoneType;
    }

    public void setZoneType(ZoneType zoneType) {
        this.zoneType = zoneType;
    }

    public HazardType getHazardType() {
        return hazardType;
    }

    public void setHazardType(HazardType hazardType) {
        this.hazardType = hazardType;
    }

    public RiskLevel getRiskLevel() {
        return riskLevel;
    }

    public void setRiskLevel(RiskLevel riskLevel) {
        this.riskLevel = riskLevel;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getGeometryGeoJson() {
        return geometryGeoJson;
    }

    public void setGeometryGeoJson(String geometryGeoJson) {
        this.geometryGeoJson = geometryGeoJson;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public OffsetDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(OffsetDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}
