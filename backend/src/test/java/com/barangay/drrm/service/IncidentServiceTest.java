package com.barangay.drrm.service;

import com.barangay.drrm.model.Incident;
import com.barangay.drrm.repository.IncidentRepository;
import com.barangay.drrm.service.IncidentService.CreateIncidentRequest;
import com.barangay.drrm.service.IncidentService.IncidentMetadataResponse;
import com.barangay.drrm.service.IncidentService.IncidentResponse;
import com.barangay.drrm.service.IncidentService.IncidentValidationException;
import com.barangay.drrm.service.IncidentService.UpdateIncidentStatusRequest;
import com.barangay.drrm.weather.WeatherReport;
import com.barangay.drrm.weather.WeatherService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class IncidentServiceTest {

    private IncidentRepository incidentRepository;
    private WeatherService weatherService;
    private IncidentService service;

    @BeforeEach
    void setUp() {
        incidentRepository = mock(IncidentRepository.class);
        weatherService = mock(WeatherService.class);
        when(incidentRepository.existsByReferenceNumberIgnoreCase(anyString())).thenReturn(false);
        when(incidentRepository.saveAndFlush(any(Incident.class))).thenAnswer(inv -> {
            Incident inc = inv.getArgument(0);
            inc.setId(1L);
            return inc;
        });
        when(incidentRepository.save(any(Incident.class))).thenAnswer(inv -> inv.getArgument(0));
        service = new IncidentService(incidentRepository, weatherService, "uploads/incidents");
    }

    @Test
    void createIncidentDividesReporterNameValidatesPhContactAndLinksWeather() {
        WeatherReport snapshot = new WeatherReport(
                "Bacacay, Albay",
                28800,
                Instant.now().getEpochSecond(),
                new WeatherReport.Current(Instant.now().getEpochSecond(), 29.5, 33.0, 14.2, 82, 3.6, "light rain", 500),
                null,
                List.of());
        when(weatherService.getLatestReport()).thenReturn(snapshot);

        CreateIncidentRequest req = new CreateIncidentRequest(
                "FIRE",
                "LOW",
                null,
                "Smoke and sparks from pole",
                "Live wire",
                4,
                null,
                "Juan",
                "Dela",
                "Cruz",
                "Jr.",
                "Barangay Resident",
                "+63917-123-4567",
                false,
                13.2934,
                123.7919,
                10.0,
                "Purok 2",
                "Rizal Street, near barangay gate",
                null,
                null,
                true,
                null,
                List.of("Active fire / heavy smoke"),
                "Residential / Structural Fire",
                null,
                true);

        IncidentResponse created = service.createIncident(req, List.of());

        assertThat(created.reporterName()).isEqualTo("Juan Dela Cruz Jr.");
        assertThat(created.reporterFirstName()).isEqualTo("Juan");
        assertThat(created.reporterMiddleName()).isEqualTo("Dela");
        assertThat(created.reporterLastName()).isEqualTo("Cruz");
        assertThat(created.reporterSuffix()).isEqualTo("Jr.");
        assertThat(created.reporterContact()).isEqualTo("09171234567");
        assertThat(created.priority()).isEqualTo("CRITICAL");
        assertThat(created.severityScore()).isEqualTo(4);
        assertThat(created.purok()).isEqualTo("Purok 2");
        assertThat(created.streetLandmark()).isEqualTo("Rizal Street, near barangay gate");
        assertThat(created.locationText()).isEqualTo("Purok 2, Rizal Street, near barangay gate");
        assertThat(created.weatherLinked()).isTrue();
        assertThat(created.weatherSummary()).contains("Bacacay, Albay").contains("light rain");
        assertThat(created.weatherDetails()).isNotNull();
        assertThat(created.weatherDetails().rainfallMm()).isEqualTo(3.6);
    }

    @Test
    void createIncidentRejectsNonElevenDigitContactAndDefaultsOtherSubCategoryToMedium() {
        CreateIncidentRequest badContact = new CreateIncidentRequest(
                "RESCUE", null, null, "Blocked path", null, 1,
                "Maria Santos", null, null, null, null, "Barangay Resident",
                "0917123", false, null, null, null, "Purok 1", "Main Rd", null,
                null, false, null, List.of(), "other", "Fallen bamboo fence", true);

        assertThatThrownBy(() -> service.createIncident(badContact, List.of()))
                .isInstanceOf(IncidentValidationException.class)
                .hasMessageContaining("11-digit");

        CreateIncidentRequest customIssue = new CreateIncidentRequest(
                "RESCUE", null, null, "Blocked path", null, 1,
                "Maria Santos", null, null, null, null, "Barangay Resident",
                "0917-555-0199", false, null, null, null, "Purok 1", "Main Rd", null,
                null, false, null, List.of(), "other", "Fallen bamboo fence", false);

        IncidentResponse created = service.createIncident(customIssue, List.of());
        assertThat(created.priority()).isEqualTo("MEDIUM");
        assertThat(created.subCategory()).isEqualTo("Fallen bamboo fence");
        assertThat(created.weatherLinked()).isFalse();
    }

    @Test
    void updateStatusExposesOfficerInChargeAndResponseUnitInPublicView() {
        Incident existing = new Incident();
        existing.setId(5L);
        existing.setReferenceNumber("BRGY-2026-005");
        existing.setCategory("UTILITY");
        existing.setPriority("HIGH");
        existing.setSeverityScore(3);
        existing.setDescription("Downed power line");
        existing.setReporterName("Ana Reyes");
        existing.setReporterContact("09181112233");
        existing.setKeepConfidential(true);
        existing.setLatitude(13.29);
        existing.setLongitude(123.79);

        when(incidentRepository.findByReferenceNumberIgnoreCase("BRGY-2026-005")).thenReturn(Optional.of(existing));

        service.updateIncidentStatus("BRGY-2026-005", new UpdateIncidentStatusRequest(
                "DISPATCHED",
                "ALECO / Utility Liaison Crew",
                "Kagawad Mario Diaz",
                "Crew en route",
                "Dispatched with perimeter tape",
                null,
                null,
                false));

        IncidentResponse publicView = service.getIncident("BRGY-2026-005", "public");
        assertThat(publicView.status()).isEqualTo("DISPATCHED");
        assertThat(publicView.assignedResponseUnit()).isEqualTo("ALECO / Utility Liaison Crew");
        assertThat(publicView.assignedOfficerName()).isEqualTo("Kagawad Mario Diaz");
        assertThat(publicView.reporterName()).isEqualTo("Confidential Reporter");
        assertThat(publicView.reporterContact()).isNull();
    }

    @Test
    void metadataExposesDropdownOptionsAndCategoryTags() {
        IncidentMetadataResponse meta = service.getIncidentMetadata();
        assertThat(meta.suffixes()).contains("None", "Jr.", "Sr.");
        assertThat(meta.affiliations()).contains("Barangay Resident", "Barangay Tanod");
        assertThat(meta.puroks()).contains("Purok 1", "Purok 2", "Purok 3");
        assertThat(meta.responseUnits()).contains("BDRRMC Rescue Team Alpha");
        assertThat(meta.hazardTagsByCategory()).containsKeys("FIRE", "RESCUE", "MEDICAL", "CRIME", "UTILITY", "OTHER");
        assertThat(meta.subCategoriesByCategory().get("FIRE")).isNotEmpty();
    }
}
