package com.barangay.drrm.config;

import com.barangay.drrm.model.EducationalFact;
import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.model.GoBagItem;
import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.repository.EduFactRepo;
import com.barangay.drrm.repository.FirstAidProcedureRepo;
import com.barangay.drrm.repository.GoBagItemRepo;
import com.barangay.drrm.repository.InformationCenterRepo;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import tools.jackson.databind.json.JsonMapper;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class InfoCenterSeederTest {

    private GoBagItemRepo goBagItems;
    private FirstAidProcedureRepo firstAid;
    private EduFactRepo facts;
    private InformationCenterRepo guides;
    private InfoCenterSeeder seeder;

    @BeforeEach
    void setUp() {
        // Fake repositories, real seed files from src/main/resources/seed
        goBagItems = mock(GoBagItemRepo.class);
        firstAid = mock(FirstAidProcedureRepo.class);
        facts = mock(EduFactRepo.class);
        guides = mock(InformationCenterRepo.class);
        seeder = new InfoCenterSeeder(JsonMapper.builder().build(),
                goBagItems, firstAid, facts, guides);
    }

    @SuppressWarnings("unchecked")
    private <T> List<T> saved(org.springframework.data.repository.CrudRepository<T, Long> repo) {
        ArgumentCaptor<List<T>> captor = ArgumentCaptor.forClass(List.class);
        verify(repo).saveAll(captor.capture());
        return captor.getValue();
    }

    @Test
    void run_fillsEveryEmptyTableFromTheSeedFiles() {
        seeder.run();

        List<GoBagItem> items = saved(goBagItems);
        assertThat(items).hasSize(15);
        assertThat(items.get(0).getName()).isEqualTo("Drinking Water");
        assertThat(items.get(14).getDisplayOrder()).isEqualTo(15);

        List<FirstAidProcedure> procedures = saved(firstAid);
        assertThat(procedures).extracting(FirstAidProcedure::getSlug).containsExactly(
                "wounded-bleeding", "thermal-burns", "bone-fracture-sprains",
                "hands-only-cpr", "choking");
        assertThat(procedures.get(0).getSteps().get(0).getLabel()).isEqualTo("Stop the bleeding");

        List<EducationalFact> factRows = saved(facts);
        assertThat(factRows).hasSize(3);
        assertThat(factRows.get(0).getImageUrl()).isEqualTo("/info-center/fact-lahar.jpg");

        List<InformationCenter> guideRows = saved(guides);
        assertThat(guideRows).extracting(InformationCenter::getDisasterType).containsOnly(
                "TYPHOON", "VOLCANIC", "LANDSLIDE", "FLOOD", "EARTHQUAKE", "FIRE");
        assertThat(guideRows).extracting(InformationCenter::getPhase).containsOnly(
                "BEFORE", "DURING", "AFTER");
        // One intro per phase: 6 disasters x 3 phases
        assertThat(guideRows).filteredOn(InformationCenter::getIsIntro).hasSize(18);
        assertThat(guideRows).filteredOn(row -> !row.getIsIntro()).hasSize(43);
    }

    @Test
    void run_leavesTablesThatAlreadyHaveDataAlone() {
        when(goBagItems.count()).thenReturn(15L);
        when(firstAid.count()).thenReturn(5L);
        when(facts.count()).thenReturn(3L);
        when(guides.count()).thenReturn(94L);

        seeder.run();

        verify(goBagItems, never()).saveAll(any());
        verify(firstAid, never()).saveAll(any());
        verify(facts, never()).saveAll(any());
        verify(guides, never()).saveAll(any());
    }
}
