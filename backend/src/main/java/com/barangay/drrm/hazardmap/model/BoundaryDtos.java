package com.barangay.drrm.hazardmap.model;

import com.fasterxml.jackson.databind.JsonNode;

import java.time.OffsetDateTime;

/** Request/response shapes of the barangay boundary endpoints. */
public final class BoundaryDtos {

    private BoundaryDtos() {
    }

    /** {@code geometry}: GeoJSON Polygon/MultiPolygon (or a Feature wrapping one). Optional on update. */
    public record BoundaryRequest(String name, String barangayCode, Boolean active, JsonNode geometry) {
    }

    public record BoundaryResponse(
            Long id,
            String name,
            String barangayCode,
            boolean active,
            JsonNode geometry,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt) {
    }
}