package com.barangay.drrm.hazardmap.controller;

import com.barangay.drrm.hazardmap.model.BoundaryDtos.BoundaryRequest;
import com.barangay.drrm.hazardmap.model.BoundaryDtos.BoundaryResponse;
import com.barangay.drrm.hazardmap.service.BarangayBoundaryService;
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

/** The "Barangay Boundaries" map layer. */
@RestController
@RequestMapping("/api/hazard-map/boundaries")
public class BarangayBoundaryController {

    private final BarangayBoundaryService boundaryService;

    public BarangayBoundaryController(BarangayBoundaryService boundaryService) {
        this.boundaryService = boundaryService;
    }

    @GetMapping
    public List<BoundaryResponse> list(@RequestParam(name = "activeOnly", defaultValue = "true") boolean activeOnly) {
        return boundaryService.list(activeOnly);
    }

    /** What the frontend draws: GeoJSON FeatureCollection of boundary outlines. */
    @GetMapping("/geojson")
    public ObjectNode geojson(@RequestParam(name = "activeOnly", defaultValue = "true") boolean activeOnly) {
        return boundaryService.featureCollection(activeOnly);
    }

    @GetMapping("/{id}")
    public BoundaryResponse get(@PathVariable("id") Long id) {
        return boundaryService.get(id);
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<BoundaryResponse> create(@RequestBody BoundaryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(boundaryService.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public BoundaryResponse update(@PathVariable("id") Long id, @RequestBody BoundaryRequest request) {
        return boundaryService.update(id, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable("id") Long id) {
        boundaryService.delete(id);
        return ResponseEntity.noContent().build();
    }
}