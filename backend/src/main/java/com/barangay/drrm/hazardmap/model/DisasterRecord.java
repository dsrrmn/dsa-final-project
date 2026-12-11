package com.barangay.drrm.hazardmap.model;

import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ImpactLevel;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.OffsetDateTime;

/**
 * One historical calamity impact on one area (the "Historical Disaster Records" data requirement:
 * calamity name/id, category, date and duration, overall impact, affected areas, casualties,
 * displaced population).
 *
 * <p>A calamity that hit several zones is entered as one record per zone, sharing the same
 * calamity name and date. That is what lets the summary count how often each zone was hit.
 *
 * <p>NEW in this version: endedOn (duration), casualties (dead/injured/missing) and displaced
 * (families/individuals). All nullable so old rows keep working (ddl-auto=update adds the columns).
 */
@Entity
@Table(name = "disaster_records")
public class DisasterRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "calamity_name", nullable = false, length = 150)
    private String calamityName;

    @Convert(converter = HazardMapEnums.HazardTypeConverter.class)
    @Column(name = "calamity_type", nullable = false, length = 30)
    private HazardType calamityType;

    @Column(name = "occurred_on", nullable = false)
    private LocalDate occurredOn;

    /** Last day of the calamity. Null = a one-day event. Duration = occurredOn..endedOn inclusive. */
    @Column(name = "ended_on")
    private LocalDate endedOn;

    /** Optional link to a mapped zone. Null when the affected area is not drawn on the map. */
    @ManyToOne
    @JoinColumn(name = "zone_id")
    private HazardMapZone zone;

    /** Always filled. Defaults to the zone's name when a zone is linked. */
    @Column(name = "affected_area_name", nullable = false, length = 150)
    private String affectedAreaName;

    @Column(name = "impact_description", nullable = false, columnDefinition = "TEXT")
    private String impactDescription;

    @Column(name = "families_affected")
    private Integer familiesAffected;

    @Column(name = "individuals_affected")
    private Integer individualsAffected;

    @Column(name = "casualties_dead")
    private Integer casualtiesDead;

    @Column(name = "casualties_injured")
    private Integer casualtiesInjured;

    @Column(name = "casualties_missing")
    private Integer casualtiesMissing;

    @Column(name = "displaced_families")
    private Integer displacedFamilies;

    @Column(name = "displaced_individuals")
    private Integer displacedIndividuals;

    /** Impact badge on the Historical Records screen. Required for new records; nullable only for rows created before this field existed. */
    @Convert(converter = HazardMapEnums.ImpactLevelConverter.class)
    @Column(name = "impact_level", length = 20)
    private ImpactLevel impactLevel;

    /** Optional picture (e.g. satellite image) shown for the calamity: an http(s) URL or a path starting with "/". */
    @Column(name = "image_url", length = 500)
    private String imageUrl;

    /** Optional reference to an Incident id (no foreign key, so incidents stay independent). */
    @Column(name = "incident_id")
    private Long incidentId;

    @Column(name = "created_at", nullable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public DisasterRecord() {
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

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCalamityName() { return calamityName; }
    public void setCalamityName(String calamityName) { this.calamityName = calamityName; }

    public HazardType getCalamityType() { return calamityType; }
    public void setCalamityType(HazardType calamityType) { this.calamityType = calamityType; }

    public LocalDate getOccurredOn() { return occurredOn; }
    public void setOccurredOn(LocalDate occurredOn) { this.occurredOn = occurredOn; }

    public LocalDate getEndedOn() { return endedOn; }
    public void setEndedOn(LocalDate endedOn) { this.endedOn = endedOn; }

    public HazardMapZone getZone() { return zone; }
    public void setZone(HazardMapZone zone) { this.zone = zone; }

    public String getAffectedAreaName() { return affectedAreaName; }
    public void setAffectedAreaName(String affectedAreaName) { this.affectedAreaName = affectedAreaName; }

    public String getImpactDescription() { return impactDescription; }
    public void setImpactDescription(String impactDescription) { this.impactDescription = impactDescription; }

    public Integer getFamiliesAffected() { return familiesAffected; }
    public void setFamiliesAffected(Integer familiesAffected) { this.familiesAffected = familiesAffected; }

    public Integer getIndividualsAffected() { return individualsAffected; }
    public void setIndividualsAffected(Integer individualsAffected) { this.individualsAffected = individualsAffected; }

    public Integer getCasualtiesDead() { return casualtiesDead; }
    public void setCasualtiesDead(Integer casualtiesDead) { this.casualtiesDead = casualtiesDead; }

    public Integer getCasualtiesInjured() { return casualtiesInjured; }
    public void setCasualtiesInjured(Integer casualtiesInjured) { this.casualtiesInjured = casualtiesInjured; }

    public Integer getCasualtiesMissing() { return casualtiesMissing; }
    public void setCasualtiesMissing(Integer casualtiesMissing) { this.casualtiesMissing = casualtiesMissing; }

    public Integer getDisplacedFamilies() { return displacedFamilies; }
    public void setDisplacedFamilies(Integer displacedFamilies) { this.displacedFamilies = displacedFamilies; }

    public Integer getDisplacedIndividuals() { return displacedIndividuals; }
    public void setDisplacedIndividuals(Integer displacedIndividuals) { this.displacedIndividuals = displacedIndividuals; }

    public ImpactLevel getImpactLevel() { return impactLevel; }
    public void setImpactLevel(ImpactLevel impactLevel) { this.impactLevel = impactLevel; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Long getIncidentId() { return incidentId; }
    public void setIncidentId(Long incidentId) { this.incidentId = incidentId; }

    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }

    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}