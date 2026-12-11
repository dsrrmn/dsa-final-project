package com.barangay.drrm.service;

import com.barangay.drrm.model.DisasterGuideResponse;
import com.barangay.drrm.model.DisasterGuideResponse.GuidePhaseResponse;
import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.repository.InformationCenterRepo;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class InformationCenterServiceTest {

    private InformationCenterRepo repository;
    private InformationCenterService service;

    @BeforeEach
    void setUp() {
        // A fake repository: no database needed
        repository = mock(InformationCenterRepo.class);
        service = new InformationCenterService(repository);
    }

    private InformationCenter record(String phase, String title, String content, int order) {
        return new InformationCenter("flood", phase, title, content, order);
    }

    @Test
    void getGuideByDisasterType_groupsRecordsIntoPhasesWithIntroAndBullets() {
        InformationCenter intro = record("during", "Intro", "Stay calm.", 1);
        intro.setIsIntro(true);
        when(repository.findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc("flood"))
                .thenReturn(List.of(
                        record("before", "Prepare", "Pack a go-bag.\nKnow your route.", 0),
                        intro,
                        record("during", "Move up", "Go to higher ground.", 2)));

        DisasterGuideResponse guide = service.getGuideByDisasterType("Flood");

        assertThat(guide.topic()).isEqualTo("flood");
        assertThat(guide.title()).isEqualTo("Flood Guide");
        assertThat(guide.phases()).containsOnlyKeys("before", "during", "after");

        GuidePhaseResponse before = guide.phases().get("before");
        assertThat(before.intro()).isNull();
        assertThat(before.sections()).hasSize(1);
        assertThat(before.sections().get(0).items())
                .containsExactly("Pack a go-bag.", "Know your route.");

        GuidePhaseResponse during = guide.phases().get("during");
        assertThat(during.intro()).isEqualTo("Stay calm.");
        assertThat(during.sections()).extracting("title").containsExactly("Move up");

        assertThat(guide.phases().get("after").sections()).isEmpty();
    }

    @Test
    void getGuideByDisasterType_answers404WhenThereAreNoRecords() {
        when(repository.findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc("fire"))
                .thenReturn(List.of());

        assertThatThrownBy(() -> service.getGuideByDisasterType("fire"))
                .isInstanceOf(ResponseStatusException.class);
    }
}
