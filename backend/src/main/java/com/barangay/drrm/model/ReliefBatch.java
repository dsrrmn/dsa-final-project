package com.barangay.drrm.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;

/**
 * One release of relief goods. The admin opens a batch with the "Activate Relief Goods Banner"
 * switch and closes it by switching it off. Households register into the open batch until
 * capacity is reached. The batch number is the first part of every reference number (02-48213-2026).
 */
@Entity
@Table(name = "relief_batches")
public class ReliefBatch {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private Integer batchNumber;

    /** Pickup day shown as the Schedule in the queue. */
    private LocalDate distributionDate;

    /** Pickup time shown under the date. */
    private LocalTime scheduleTime;

    /** Pickup site shown as the Site in the queue. */
    private String location;

    /** How many households can register in this batch (how many goods can be given out). */
    private Integer capacity;

    /** Inventory bundle (bundles.id) this batch gives out: each claimed request takes one ready bundle. */
    private Long bundleId;

    /** True while registration is open (banner switched on). */
    @Column(nullable = false)
    private boolean active = false;

    private OffsetDateTime openedAt;

    private OffsetDateTime closedAt;

    public ReliefBatch() {
    }

    public Long getId() {
        return id;
    }

    public Long getBundleId() {
        return bundleId;
    }

    public void setBundleId(Long bundleId) {
        this.bundleId = bundleId;
    }

    public Integer getBatchNumber() {
        return batchNumber;
    }

    public void setBatchNumber(Integer batchNumber) {
        this.batchNumber = batchNumber;
    }

    public LocalDate getDistributionDate() {
        return distributionDate;
    }

    public void setDistributionDate(LocalDate distributionDate) {
        this.distributionDate = distributionDate;
    }

    public LocalTime getScheduleTime() {
        return scheduleTime;
    }

    public void setScheduleTime(LocalTime scheduleTime) {
        this.scheduleTime = scheduleTime;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public Integer getCapacity() {
        return capacity;
    }

    public void setCapacity(Integer capacity) {
        this.capacity = capacity;
    }

    public boolean isActive() {
        return active;
    }

    public void setActive(boolean active) {
        this.active = active;
    }

    public OffsetDateTime getOpenedAt() {
        return openedAt;
    }

    public void setOpenedAt(OffsetDateTime openedAt) {
        this.openedAt = openedAt;
    }

    public OffsetDateTime getClosedAt() {
        return closedAt;
    }

    public void setClosedAt(OffsetDateTime closedAt) {
        this.closedAt = closedAt;
    }
}
