
package com.barangay.drrm.service;

import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.model.DisasterGuideResponse;
import com.barangay.drrm.model.DisasterGuideResponse.GuidePhaseResponse;
import com.barangay.drrm.model.DisasterGuideResponse.GuideSectionResponse;

import com.barangay.drrm.repository.InformationCenterRepo;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class InformationCenterService {

    private final InformationCenterRepo repository;

    public InformationCenterService(
            InformationCenterRepo repository) {
        this.repository = repository;
    }

    // Retrieve all active preparedness guides
    public List<InformationCenter> getAllGuides() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // Retrieve one complete guide for a disaster category
    public DisasterGuideResponse getGuideByDisasterType(
            String disasterType) {

        if (disasterType == null || disasterType.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Disaster type is required."
            );
        }

        String topic = disasterType.trim().toLowerCase(Locale.ROOT);

        List<InformationCenter> records =
                repository
                .findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
                        topic
                );

        if (records.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "No preparedness guide found for: " + topic
            );
        }

        Map<String, GuidePhaseResponse> phases =
                new LinkedHashMap<>();

        phases.put("before", buildPhase(records, "before"));
        phases.put("during", buildPhase(records, "during"));
        phases.put("after", buildPhase(records, "after"));

        String guideTitle = capitalize(topic) + " Guide";

        return new DisasterGuideResponse(
                topic,
                guideTitle,
                phases
        );
    }

    // Organize records into sections for a particular phase
    private GuidePhaseResponse buildPhase(
            List<InformationCenter> records,
            String phaseName) {

        String intro = null;
        List<GuideSectionResponse> sections = new ArrayList<>();

        for (InformationCenter record : records) {

            if (record.getPhase() == null ||
                    !record.getPhase().trim()
                            .equalsIgnoreCase(phaseName)) {
                continue;
            }

            // The intro row becomes the phase's lead sentence, not a section
            if (Boolean.TRUE.equals(record.getIsIntro())) {
                intro = record.getContent();
                continue;
            }

            // Each line of the content is one bullet point
            List<String> items = new ArrayList<>();
            for (String line : record.getContent().split("\n")) {
                if (!line.isBlank()) {
                    items.add(line.trim());
                }
            }

            sections.add(
                    new GuideSectionResponse(
                            record.getTitle(),
                            items
                    )
            );
        }

        return new GuidePhaseResponse(intro, sections);
    }

    // Capitalize the disaster category for display
    private String capitalize(String value) {
        if (value == null || value.isBlank()) {
            return value;
        }

        return value.substring(0, 1).toUpperCase(Locale.ROOT)
                + value.substring(1).toLowerCase(Locale.ROOT);
    }

    // Search guides by disaster type, phase, or keyword
    public List<InformationCenter> searchGuides(
            String disasterType,
            String phase,
            String keyword) {

        List<InformationCenter> guides = getAllGuides();
        List<InformationCenter> results = new ArrayList<>();

        for (InformationCenter guide : guides) {

            boolean matchesDisaster =
                    disasterType == null || disasterType.isBlank() ||
                    guide.getDisasterType().equalsIgnoreCase(disasterType.trim());

            boolean matchesPhase =
                    phase == null || phase.isBlank() ||
                    guide.getPhase().equalsIgnoreCase(phase.trim());

            boolean matchesKeyword = true;

            if (keyword != null && !keyword.isBlank()) {
                String search = keyword.toLowerCase(Locale.ROOT);

                matchesKeyword =
                        guide.getTitle().toLowerCase(Locale.ROOT)
                                .contains(search)
                        ||
                        guide.getContent().toLowerCase(Locale.ROOT)
                                .contains(search);
            }

            if (matchesDisaster && matchesPhase && matchesKeyword) {
                results.add(guide);
            }
        }

        return results;
    }
}
