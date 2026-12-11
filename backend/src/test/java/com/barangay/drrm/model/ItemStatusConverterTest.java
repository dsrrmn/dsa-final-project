package com.barangay.drrm.model;

import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class ItemStatusConverterTest {

    private final ItemStatusConverter converter = new ItemStatusConverter();

    @Test
    void everyStatusSurvivesASaveAndLoad() {
        for (ItemStatus status : ItemStatus.values()) {
            assertThat(converter.convertToEntityAttribute(converter.convertToDatabaseColumn(status))).isEqualTo(status);
        }
    }
}
