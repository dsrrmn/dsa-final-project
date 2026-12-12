package com.barangay.drrm.controller;

import com.barangay.drrm.dto.BundleCreateRequest;
import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.service.BundleService;
import com.barangay.drrm.service.InventoryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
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
import java.util.Map;

@RestController
@RequestMapping("/api/v1/inventory/bundles")

public class BundleController {

    private final BundleService bundleService;
    private final InventoryService inventoryService;

    public BundleController(BundleService bundleService, InventoryService inventoryService) {
        this.inventoryService = inventoryService;
        this.bundleService = bundleService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Bundle> createBundle(@RequestBody BundleCreateRequest request) {
        Bundle bundle = bundleService.createBundle(request);
        return new ResponseEntity<>(bundle, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllBundles() {
        return ResponseEntity.ok(bundleService.getAllBundlesWithCalculations());
    }

    /**
     * Item picker for Add/Edit Bundle: one entry per product, all brands counted together.
     * Optional search matches any brand's name, SKU, type, product, variant or brand by prefix.
     * Send an entry's itemId as the bundle line's itemId.
     */
    @GetMapping("/pools")
    public ResponseEntity<List<InventoryService.BundlePoolView>> getBundlePools(
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(inventoryService.getBundlePools(search));
    }

    @PostMapping("/{id}/assemble")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> assembleKits(
            @PathVariable Long id,
            @RequestParam(defaultValue = "1") int count) {
        return ResponseEntity.ok(bundleService.assembleKits(id, count));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Bundle> updateBundle(
            @PathVariable Long id,
            @RequestBody BundleCreateRequest request) {
        return ResponseEntity.ok(bundleService.updateBundle(id, request));
    }

    /** Archives the bundle (kits go back to stock; the recipe is kept for Recover). */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteBundle(@PathVariable Long id) {
        bundleService.deleteBundle(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/archived")
    public ResponseEntity<List<Map<String, Object>>> getArchivedBundles() {
        return ResponseEntity.ok(bundleService.getArchivedBundles());
    }

    /** Recovers an archived bundle. No body: the bundle's items are lazy and the client reloads the list anyway. */
    @PostMapping("/{id}/restore")
    public ResponseEntity<Void> restoreBundle(@PathVariable Long id) {
        bundleService.restoreBundle(id);
        return ResponseEntity.noContent().build();
    }
}
