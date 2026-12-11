package com.barangay.drrm.hazardmap.controller;

import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneLookupResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneRequest;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneResponse;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.service.HazardMapZoneService;
import com.fasterxml.jackson.databind.node.ObjectNode;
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

import java.util.List;

/**
 * Handles the HTTP requests for Subfeature 1: colour-coded Safe and Danger zones.
 * (Controller = HTTP requests; the core logic is in HazardMapZoneService.)
 *
 * <p>GET /geojson is what the frontend map overlays. The green "Safe Zones" and red "Danger Zones"
 * toggle buttons can filter with {@code ?type=SAFE} / {@code ?type=DANGER} or just filter the
 * features client-side on {@code properties.zoneType}.
 */
@RestController
@RequestMapping("/api/hazard-map/zones")
public class HazardMapZoneController {

    private final HazardMapZoneService hazardMapZoneService;

    public HazardMapZoneController(HazardMapZoneService hazardMapZoneService) {
        this.hazardMapZoneService = hazardMapZoneService;
    }

    @GetMapping
    public List<ZoneResponse> list(
            @RequestParam(name = "type", required = false) ZoneType type,
            @RequestParam(name = "hazardType", required = false) HazardType hazardType,
            @RequestParam(name = "activeOnly", defaultValue = "true") boolean activeOnly) {
        return hazardMapZoneService.list(type, hazardType, activeOnly);
    }

    @GetMapping("/geojson")
    public ObjectNode geojson(
            @RequestParam(name = "type", required = false) ZoneType type,
            @RequestParam(name = "hazardType", required = false) HazardType hazardType,
            @RequestParam(name = "activeOnly", defaultValue = "true") boolean activeOnly) {
        return hazardMapZoneService.featureCollection(type, hazardType, activeOnly);
    }

    @GetMapping("/lookup")
    public ZoneLookupResponse lookup(
            @RequestParam(name = "lat") double lat,
            @RequestParam(name = "lng") double lng) {
        return hazardMapZoneService.lookup(lat, lng);
    }

    @GetMapping("/{id}")
    public ZoneResponse get(@PathVariable("id") Long id) {
        return hazardMapZoneService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ZoneResponse> create(@RequestBody ZoneRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hazardMapZoneService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ZoneResponse update(@PathVariable("id") Long id, @RequestBody ZoneRequest request) {
        return hazardMapZoneService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        hazardMapZoneService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
