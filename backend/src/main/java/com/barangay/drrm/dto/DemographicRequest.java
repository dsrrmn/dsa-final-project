package com.barangay.drrm.dto;

/** Body of POST /api/demographics and PUT /api/demographics/{id}. */
public record DemographicRequest(
        String purokName,
        Integer totalPopulation,
        Integer seniorCitizens,
        Integer pwdCount,
        Integer infantsToddlers,
        Integer pregnantWomen
) {
}
