package com.barangay.drrm.hazardmap.controller;

import com.barangay.drrm.hazardmap.model.LandmarkDtos.LandmarkRequest;
import com.barangay.drrm.hazardmap.model.LandmarkDtos.LandmarkResponse;
import com.barangay.drrm.hazardmap.model.LandmarkType;
import com.barangay.drrm.hazardmap.service.LandmarkService;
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
 * Pinpoint landmarks on the barangay map: barangay hall, health center and evacuation center.
 * POST/PUT/DELETE only manage halls and health centers (evacuation centers have their own API).
 */
@RestController
@RequestMapping("/api/hazard-map/landmarks")
public class LandmarkController {

    private final LandmarkService landmarkService;

    public LandmarkController(LandmarkService landmarkService) {
        this.landmarkService = landmarkService;
    }

    @GetMapping
    public List<LandmarkResponse> list(
            @RequestParam(name = "type", required = false) LandmarkType type,
            @RequestParam(name = "activeOnly", defaultValue = "true") boolean activeOnly) {
        return landmarkService.list(type, activeOnly);
    }

    /** Points for the map layer: GeoJSON FeatureCollection. */
    @GetMapping("/geojson")
    public ObjectNode geojson(@RequestParam(name = "type", required = false) LandmarkType type) {
        return landmarkService.featureCollection(type);
    }

    /** "Nearest Evacuation" list. Defaults to evacuation centers; each item has distanceKm. */
    @GetMapping("/nearest")
    public List<LandmarkResponse> nearest(
            @RequestParam(name = "lat") double lat,
            @RequestParam(name = "lng") double lng,
            @RequestParam(name = "type", required = false) LandmarkType type,
            @RequestParam(name = "limit", required = false) Integer limit) {
        return landmarkService.nearest(lat, lng, type, limit);
    }

    @GetMapping("/{id}")
    public LandmarkResponse get(@PathVariable("id") Long id) {
        return landmarkService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<LandmarkResponse> create(@RequestBody LandmarkRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(landmarkService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public LandmarkResponse update(@PathVariable("id") Long id, @RequestBody LandmarkRequest request) {
        return landmarkService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        landmarkService.delete(id);
        return ResponseEntity.noContent().build();
    }
}