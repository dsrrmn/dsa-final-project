package com.barangay.drrm.model;

import jakarta.persistence.*;

@Entity
@Table(name = "preparedness_guides")
public class InformationCenter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "disaster_type", nullable = false)
    private String disasterType;

    @Column(name = "phase", nullable = false)
    private String phase;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "content", nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    // True for the italic lead sentence shown above a phase's sections.
    // An intro row uses only its content; the title is ignored.
    @Column(name = "is_intro", nullable = false,
            columnDefinition = "boolean default false")
    private Boolean isIntro = false;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // Required by JPA
    public InformationCenter() {
    }

    public InformationCenter(String disasterType, String phase,
                             String title, String content,
                             Integer displayOrder) {
        this.disasterType = disasterType;
        this.phase = phase;
        this.title = title;
        this.content = content;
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

    public String getPhase() {
        return phase;
    }

    public void setPhase(String phase) {
        this.phase = phase;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getContent() {
        return content;
    }

    public void setContent(String content) {
        this.content = content;
    }

    public Integer getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(Integer displayOrder) {
        this.displayOrder = displayOrder;
    }

    public Boolean getIsIntro() {
        return isIntro;
    }

    public void setIsIntro(Boolean isIntro) {
        this.isIntro = isIntro;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }
}