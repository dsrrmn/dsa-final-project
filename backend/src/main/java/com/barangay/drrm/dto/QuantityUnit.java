package com.barangay.drrm.dto;

/**
 * What a quantity in a request is counted in. Stock is always stored in base units;
 * CONTAINER quantities are multiplied by the item's units per container.
 */
public enum QuantityUnit {
    /** The item's base unit, e.g. bottles. Default. */
    BASE_UNIT,
    /** The item's container, e.g. boxes. Only for items that have a container. */
    CONTAINER
}
