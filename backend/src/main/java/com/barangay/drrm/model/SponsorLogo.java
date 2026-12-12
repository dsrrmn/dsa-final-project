package com.barangay.drrm.model;

import jakarta.persistence.*;

/**
 * Uploaded logo of a sponsor, stored in the database (not on one laptop's disk),
 * so every computer sharing the database shows it. Kept in its own table so
 * loading the sponsor list doesn't load every picture.
 */
@Entity
@Table(name = "sponsor_logos")
public class SponsorLogo {

    /** Same as the sponsor's id. */
    @Id
    private Long sponsorId;

    @Column(nullable = false)
    private String contentType;   // image/png, image/jpeg or image/webp

    @Column(nullable = false, columnDefinition = "bytea")
    private byte[] data;

    public SponsorLogo() {
    }

    public SponsorLogo(Long sponsorId, String contentType, byte[] data) {
        this.sponsorId = sponsorId;
        this.contentType = contentType;
        this.data = data;
    }

    public Long getSponsorId() {
        return sponsorId;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public byte[] getData() {
        return data;
    }

    public void setData(byte[] data) {
        this.data = data;
    }
}
