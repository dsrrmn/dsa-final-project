package com.barangay.drrm.controller;

import com.barangay.drrm.model.CareItem;
import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.service.FirstAidProcedureService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.util.List;
import java.util.Optional;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class FirstAidProcedureControllerTest {

    private FirstAidProcedureService service;
    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        // A fake service and a mini web layer: no database, no full app
        service = mock(FirstAidProcedureService.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new FirstAidProcedureController(service))
                .build();
    }

    // Builds a sample topic for the tests
    private FirstAidProcedure topic(String slug, String title) {
        return new FirstAidProcedure(
                slug,
                title,
                List.of(new CareItem("Step", "sample step")),
                List.of(new CareItem("Do", "sample do")),
                List.of(new CareItem("Don't", "sample don't")),
                1);
    }

    @Test
    void getAllProcedures_returnsTheTopicsAsJson() throws Exception {
        when(service.getAllProcedures()).thenReturn(List.of(
                topic("wounded-bleeding", "Wounded and bleeding"),
                topic("thermal-burns", "Thermal burns")));

        mockMvc.perform(get("/api/first-aid"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].slug").value("wounded-bleeding"))
                .andExpect(jsonPath("$[0].title").value("Wounded and bleeding"))
                .andExpect(jsonPath("$[1].title").value("Thermal burns"));
    }

    @Test
    void getProcedure_returnsOneTopicWithItsSections() throws Exception {
        when(service.getProcedureBySlug("choking"))
                .thenReturn(Optional.of(topic("choking", "Choking")));

        mockMvc.perform(get("/api/first-aid/choking"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Choking"))
                .andExpect(jsonPath("$.steps[0].label").value("Step"))
                .andExpect(jsonPath("$.steps[0].text").value("sample step"))
                .andExpect(jsonPath("$.dos[0].label").value("Do"))
                .andExpect(jsonPath("$.donts[0].text").value("sample don't"));
    }

    @Test
    void getProcedure_answers404WhenTheTopicDoesNotExist() throws Exception {
        when(service.getProcedureBySlug("missing")).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/first-aid/missing"))
                .andExpect(status().isNotFound());
    }
}
