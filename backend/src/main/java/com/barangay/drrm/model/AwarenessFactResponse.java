
package com.barangay.drrm.model;

public record AwarenessFactResponse(
    String id,
    String title,
    String fact,
    String image
) {
    public static AwarenessFactResponse from(
            EducationalFact educationalFact) {

        return new AwarenessFactResponse(
            String.valueOf(educationalFact.getId()),
            educationalFact.getTitle(),
            educationalFact.getFact(),
            educationalFact.getImageUrl() == null
                ? ""
                : educationalFact.getImageUrl()
        );
    }
}

