package com.barangay.drrm.service;

import com.barangay.drrm.model.CareItem;
import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.repository.FirstAidProcedureRepo;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class FirstAidProcedureServiceTest {

    private FirstAidProcedureRepo repository;
    private FirstAidProcedureService service;

    @BeforeEach
    void setUp() {
        // A fake repository: no database needed
        repository = mock(FirstAidProcedureRepo.class);
        service = new FirstAidProcedureService(repository);
    }

    // Builds a sample topic for the tests
    private FirstAidProcedure procedure(String slug, String title) {
        return new FirstAidProcedure(
                slug,
                title,
                List.of(new CareItem("Step", "sample step")),
                List.of(new CareItem("Do", "sample do")),
                List.of(new CareItem("Don't", "sample don't")),
                1);
    }

    @Test
    void getAllProcedures_returnsTheTopicsFromTheRepositoryInOrder() {
        List<FirstAidProcedure> topics = List.of(
                procedure("wounded-bleeding", "Wounded and bleeding"),
                procedure("thermal-burns", "Thermal burns"));
        when(repository.findByIsActiveTrueOrderByDisplayOrderAsc())
                .thenReturn(topics);

        assertThat(service.getAllProcedures())
                .containsExactlyElementsOf(topics);
    }

    @Test
    void getProcedureBySlug_returnsTheActiveTopic() {
        FirstAidProcedure topic = procedure("choking", "Choking");
        when(repository.findBySlugAndIsActiveTrue("choking"))
                .thenReturn(Optional.of(topic));

        assertThat(service.getProcedureBySlug("choking")).contains(topic);
    }

    @Test
    void getProcedureBySlug_returnsNothingWhenTheSlugIsUnknownOrHidden() {
        // Hidden topics are filtered out by the repository query itself
        when(repository.findBySlugAndIsActiveTrue("missing"))
                .thenReturn(Optional.empty());

        assertThat(service.getProcedureBySlug("missing")).isEmpty();
    }
}
