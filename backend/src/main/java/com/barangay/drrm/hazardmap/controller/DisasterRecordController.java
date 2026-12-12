package com.barangay.drrm.hazardmap.controller;

import com.barangay.drrm.hazardmap.model.HazardMapDtos.CalamitySummary;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.DisasterRecordRequest;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.DisasterRecordResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.HistoricalIncidentResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.RecurringZoneSummary;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.service.DisasterRecordService;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

/**
 * Handles the HTTP requests for Subfeature 3: historical disaster zone records.
 * (Controller = HTTP requests; the core logic is in DisasterRecordService.)
 */
@RestController
@RequestMapping("/api/hazard-map/history")
public class DisasterRecordController {

    private final DisasterRecordService disasterRecordService;

    public DisasterRecordController(DisasterRecordService disasterRecordService) {
        this.disasterRecordService = disasterRecordService;
    }

    @GetMapping
    public List<DisasterRecordResponse> list(
            @RequestParam(name = "from", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(name = "to", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to,
            @RequestParam(name = "zoneId", required = false) Long zoneId,
            @RequestParam(name = "calamityType", required = false) HazardType calamityType) {
        return disasterRecordService.list(from, to, zoneId, calamityType);
    }

    /**
     * The Historical Records screen's list: one row per calamity, newest first.
     * {@code q} = "Search by typhoon name", {@code year} = the "All years" dropdown.
     */
    @GetMapping("/calamities")
    public List<CalamitySummary> calamities(
            @RequestParam(name = "year", required = false) Integer year,
            @RequestParam(name = "q", required = false) String q) {
        return disasterRecordService.calamities(year, q);
    }

    /** Options for the "All years" dropdown, newest first. */
    @GetMapping("/years")
    public List<Integer> years() {
        return disasterRecordService.years();
    }

    /** "View affected areas": GeoJSON FeatureCollection of the zones a calamity hit. */
    @GetMapping("/calamities/{id}/areas")
    public ObjectNode calamityAreas(@PathVariable("id") Long id) {
        return disasterRecordService.calamityAreas(id);
    }

    /** Per-area hit counts; {@code recurring=true} marks repeatedly affected areas. */
    @GetMapping("/summary")
    public List<RecurringZoneSummary> summary(
            @RequestParam(name = "minOccurrences", required = false) Integer minOccurrences) {
        return disasterRecordService.summary(minOccurrences);
    }

    /** Verified incidents from the Incident Reports subsystem, tagged with the zone they fall in. */
    @GetMapping("/incidents")
    public List<HistoricalIncidentResponse> incidents(
            @RequestParam(name = "from", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(name = "to", required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return disasterRecordService.verifiedIncidents(from, to);
    }

    @GetMapping("/{id}")
    public DisasterRecordResponse get(@PathVariable("id") Long id) {
        return disasterRecordService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DisasterRecordResponse> create(@RequestBody DisasterRecordRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(disasterRecordService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public DisasterRecordResponse update(@PathVariable("id") Long id, @RequestBody DisasterRecordRequest request) {
        return disasterRecordService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        disasterRecordService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
