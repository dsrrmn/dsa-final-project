package com.barangay.drrm.hazardmap.model;

/** Request/response shapes of the landmark endpoints. */
public final class LandmarkDtos {

    private LandmarkDtos() {
    }

    /** Create/update body for a BARANGAY_HALL or HEALTH_CENTER. */
    public record LandmarkRequest(
            String name,
            LandmarkType landmarkType,
            String address,
            String contactNumber,
            Double latitude,
            Double longitude,
            Boolean active) {
    }

    /**
     * One pin on the map. {@code id} is unique across both sources ("landmark-5" or "evac-3");
     * {@code source} is "LANDMARK" or "EVACUATION_CENTER"; {@code sourceId} is the id in that table.
     * {@code capacity}/{@code status} are only set for evacuation centers. {@code distanceKm} is only
     * set by the /nearest endpoint.
     */
    public record LandmarkResponse(
            String id,
            String source,
            Long sourceId,
            String name,
            LandmarkType landmarkType,
            String address,
            String contactNumber,
            Double latitude,
            Double longitude,
            boolean active,
            Integer capacity,
            String status,
            String color,
            Double distanceKm) {
    }
}