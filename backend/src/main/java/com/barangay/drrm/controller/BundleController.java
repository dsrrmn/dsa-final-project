package com.barangay.drrm.controller;

import com.barangay.drrm.dto.BundleCreateRequest;
import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.service.BundleService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/inventory/bundles")

public class BundleController {

    private final BundleService bundleService;

    public BundleController(BundleService bundleService) {
        this.bundleService = bundleService;
    }

    @PostMapping
    public ResponseEntity<Bundle> createBundle(@RequestBody BundleCreateRequest request) {
        Bundle bundle = bundleService.createBundle(request);
        return new ResponseEntity<>(bundle, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllBundles() {
        return ResponseEntity.ok(bundleService.getAllBundlesWithCalculations());
    }

    @PostMapping("/{id}/assemble")
    public ResponseEntity<Map<String, Object>> assembleKits(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int count) {
        return ResponseEntity.ok(bundleService.assembleKits(id, count));
    }
}
