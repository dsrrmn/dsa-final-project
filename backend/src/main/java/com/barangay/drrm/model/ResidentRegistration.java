package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;

/**
 * One row per registration that was added to the demographic counts: what it added, and a one-way
 * hash of the email so the same account can't be counted twice. No names or contact details are kept.
 */
@Entity
@Table(name = "resident_registrations")
public class ResidentRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** SHA-256 of the lowercased, trimmed email (hex). Unique, so a repeat registration is rejected. */
    @Column(name = "email_hash", nullable = false, unique = true, length = 64)
    private String emailHash;

    /** The demographic record the counts were added to. */
    @Column(name = "demographic_id", nullable = false)
    private Long demographicId;

    @Column(name = "people_counted", nullable = false)
    private Integer peopleCounted;

    @Column(name = "seniors_counted", nullable = false)
    private Integer seniorsCounted;

    @Column(name = "pwd_counted", nullable = false)
    private Integer pwdCounted;

    @Column(name = "minors_counted", nullable = false)
    private Integer minorsCounted;

    @Column(name = "pregnant_counted", nullable = false)
    private Integer pregnantCounted;

    @Column(name = "registered_at", nullable = false)
    private OffsetDateTime registeredAt;

    public ResidentRegistration() {
    }

    public ResidentRegistration(String emailHash, Long demographicId, int people, int seniors, int pwd,
                                int minors, int pregnant, OffsetDateTime registeredAt) {
        this.emailHash = emailHash;
        this.demographicId = demographicId;
        this.peopleCounted = people;
        this.seniorsCounted = seniors;
        this.pwdCounted = pwd;
        this.minorsCounted = minors;
        this.pregnantCounted = pregnant;
        this.registeredAt = registeredAt;
    }

    public Long getId() {
        return id;
    }

    public String getEmailHash() {
        return emailHash;
    }

    public Long getDemographicId() {
        return demographicId;
    }

    public Integer getPeopleCounted() {
        return peopleCounted;
    }

    public Integer getSeniorsCounted() {
        return seniorsCounted;
    }

    public Integer getPwdCounted() {
        return pwdCounted;
    }

    public Integer getMinorsCounted() {
        return minorsCounted;
    }

    public Integer getPregnantCounted() {
        return pregnantCounted;
    }

    public OffsetDateTime getRegisteredAt() {
        return registeredAt;
    }
}
