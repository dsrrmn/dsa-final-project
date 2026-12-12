
package com.barangay.drrm.model;

import jakarta.persistence.*;

@Entity
@Table(name = "inventory_category_options", uniqueConstraints = @UniqueConstraint(
        name = "uk_inventory_category_option", columnNames = {"category", "depth", "parent_value", "`value`"}))
public class CategoryOption {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 64)
    private ItemCategory category;

    @Column(nullable = false)
    private Integer depth;

    @Column(name = "parent_value", nullable = false, length = 255)
    private String parentValue = "";
    // Existing databases call this column "value"; quoted because H2 reserves the word.
    @Column(name = "`value`", nullable = false, length = 255)
    private String value;

    public CategoryOption() {
    }

    public CategoryOption(
            ItemCategory category,
            Integer depth,
            String parentValue,
            String value
    ) {
        this.category = category;
        this.depth = depth;
        this.parentValue = parentValue == null ? "" : parentValue;
        this.value = value;
    }

    public Long getId() {
        return id;
    }

    public ItemCategory getCategory() {
        return category;
    }

    public void setCategory(ItemCategory category) {
        this.category = category;
    }

    public Integer getDepth() {
        return depth;
    }

    public String getParentValue() {
        return parentValue;
    }

    public void setDepth(Integer depth) {
        this.depth = depth;
    }

    public void setParentValue(String parentValue) {
        this.parentValue = parentValue == null ? "" : parentValue;
    }

    public String getValue() {
        return value;
    }
}
