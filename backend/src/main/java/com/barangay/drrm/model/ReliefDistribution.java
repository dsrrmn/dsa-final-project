
package com.barangay.drrm.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Column;
import jakarta.persistence.PrePersist;

import java.time.LocalDate;

@Entity
@Table(name = "relief_distributions")
public class ReliefDistribution {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private String location;

    @Column(nullable = false)
    private LocalDate distributionDate;

    @Column(nullable = false)
    private Integer capacity;

    @Column(nullable = false)
    private String status = "PLANNED";

    public ReliefDistribution() {
    }

    public ReliefDistribution(String title, String location,
                             LocalDate distributionDate, Integer capacity) {
        this.title = title;
        this.location = location;
        this.distributionDate = distributionDate;
        this.capacity = capacity;
    }

    @PrePersist
    protected void onPrePersist() {
        if (status == null) {
            status = "PLANNED";
        }
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public LocalDate getDistributionDate() {
        return distributionDate;
    }

    public void setDistributionDate(LocalDate distributionDate) {
        this.distributionDate = distributionDate;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}