package com.barangay.drrm.model;

import java.util.List;
import java.util.Map;

public record DisasterGuideResponse(
        String topic,
        String title,
        Map<String, GuidePhaseResponse> phases
) {

    public record GuidePhaseResponse(
            String intro,
            List<GuideSectionResponse> sections
    ) {
    }

    public record GuideSectionResponse(
            String title,
            List<String> items
    ) {
    }
}
