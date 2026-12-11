package com.barangay.drrm.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "disaster_information",
    indexes = {
        @Index(
            name = "idx_disaster_information_type",
            columnList = "disaster_type"
        )
    }
)
public class DisasterInformation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "disaster_type", nullable = false, unique = true, length = 50)
    private String disasterType;

    @Column(name = "display_name", nullable = false, length = 100)
    private String displayName;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "causes", columnDefinition = "TEXT")
    private String causes;

    @Column(name = "characteristics", columnDefinition = "TEXT")
    private String characteristics;

    @Column(name = "possible_effects", columnDefinition = "TEXT")
    private String possibleEffects;

    @Column(name = "warning_signs", columnDefinition = "TEXT")
    private String warningSigns;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // Required by JPA
    public DisasterInformation() {
    }

    public DisasterInformation(
            String disasterType,
            String displayName,
            String description,
            String causes,
            String characteristics,
            String possibleEffects,
            String warningSigns,
            Integer displayOrder) {

        this.disasterType = disasterType;
        this.displayName = displayName;
        this.description = description;
        this.causes = causes;
        this.characteristics = characteristics;
        this.possibleEffects = possibleEffects;
        this.warningSigns = warningSigns;
        this.displayOrder = displayOrder;
        this.isActive = true;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDisasterType() {
        return disasterType;
    }

    public void setDisasterType(String disasterType) {
        this.disasterType = disasterType;
    }

    public String getDisplayName() {
        return displayName;
    }

    public void setDisplayName(String displayName) {
        this.displayName = displayName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getCauses() {
        return causes;
    }

    public void setCauses(String causes) {
        this.causes = causes;
    }

    public String getCharacteristics() {
        return characteristics;
    }

    public void setCharacteristics(String characteristics) {
        this.characteristics = characteristics;
    }

    public String getPossibleEffects() {
        return possibleEffects;
    }

    public void setPossibleEffects(String possibleEffects) {
        this.possibleEffects = possibleEffects;
    }

    public String getWarningSigns() {
        return warningSigns;
    }

    public void setWarningSigns(String warningSigns) {
        this.warningSigns = warningSigns;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}
