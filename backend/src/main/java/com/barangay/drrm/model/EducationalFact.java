package com.barangay.drrm.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "educational_facts",
    indexes = {
        @Index(
            name = "idx_educational_fact_type",
            columnList = "disaster_type"
        )
    }
)
public class EducationalFact {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "disaster_type", nullable = false, length = 50)
    private String disasterType;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Column(name = "fact", nullable = false, columnDefinition = "TEXT")
    private String fact;

    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder = 0;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // Required by JPA
    public EducationalFact() {
    }

    public EducationalFact(
            String disasterType,
            String title,
            String fact,
            String imageUrl,
            Integer displayOrder) {

        this.disasterType = disasterType;
        this.title = title;
        this.fact = fact;
        this.imageUrl = imageUrl;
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

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getFact() {
        return fact;
    }

    public void setFact(String fact) {
        this.fact = fact;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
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
