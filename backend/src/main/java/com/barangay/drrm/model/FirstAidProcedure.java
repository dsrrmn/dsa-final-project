package com.barangay.drrm.model;

import jakarta.persistence.*;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "first_aid_procedures")
public class FirstAidProcedure {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stable name used in the page URL, e.g. "wounded-bleeding"
    @Column(name = "slug", nullable = false, unique = true, length = 100)
    private String slug;

    // Topic name shown on the card and popup, e.g. "Wounded and bleeding"
    @Column(name = "title", nullable = false)
    private String title;

    // "Step-by-Step Care" section, in order
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "first_aid_step_items",
            joinColumns = @JoinColumn(name = "procedure_id"))
    @OrderColumn(name = "position")
    private List<CareItem> steps = new ArrayList<>();

    // "DO's" section
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "first_aid_do_items",
            joinColumns = @JoinColumn(name = "procedure_id"))
    @OrderColumn(name = "position")
    private List<CareItem> dos = new ArrayList<>();

    // "DON'Ts" section
    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "first_aid_dont_items",
            joinColumns = @JoinColumn(name = "procedure_id"))
    @OrderColumn(name = "position")
    private List<CareItem> donts = new ArrayList<>();

    // Order of the cards in the First Aid list
    @Column(name = "display_order", nullable = false)
    private Integer displayOrder;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    // Required by JPA
    public FirstAidProcedure() {
    }

    public FirstAidProcedure(String slug, String title, List<CareItem> steps,
                             List<CareItem> dos, List<CareItem> donts,
                             Integer displayOrder) {
        this.slug = slug;
        this.title = title;
        this.steps = steps;
        this.dos = dos;
        this.donts = donts;
        this.displayOrder = displayOrder;
        this.isActive = true;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public List<CareItem> getSteps() {
        return steps;
    }

    public void setSteps(List<CareItem> steps) {
        this.steps = steps;
    }

    public List<CareItem> getDos() {
        return dos;
    }

    public void setDos(List<CareItem> dos) {
        this.dos = dos;
    }

    public List<CareItem> getDonts() {
        return donts;
    }

    public void setDonts(List<CareItem> donts) {
        this.donts = donts;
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
