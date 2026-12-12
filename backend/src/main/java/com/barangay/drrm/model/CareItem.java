package com.barangay.drrm.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

// One bullet in a First Aid section: a bold label, then the details.
// The frontend shows it as "label: text".
@Embeddable
public class CareItem {

    @Column(name = "label", nullable = false)
    private String label;

    @Column(name = "detail", nullable = false, columnDefinition = "TEXT")
    private String text;

    // Required by JPA
    public CareItem() {
    }

    public CareItem(String label, String text) {
        this.label = label;
        this.text = text;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
