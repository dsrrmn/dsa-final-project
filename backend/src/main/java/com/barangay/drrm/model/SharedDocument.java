package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** One JSON document the admin edits and every visitor reads (evacuation centers, hazard zones). */
@Entity
@Table(name = "shared_documents")
public class SharedDocument {

    @Id
    @Column(name = "doc_key", length = 64)
    private String key;

    @Column(name = "body", nullable = false, columnDefinition = "TEXT")
    private String body;

    protected SharedDocument() {
    }

    public SharedDocument(String key, String body) {
        this.key = key;
        this.body = body;
    }

    public String getBody() {
        return body;
    }
}
