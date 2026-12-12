package com.barangay.drrm.controller;

import com.barangay.drrm.dto.ItemCreateRequest;
import com.barangay.drrm.dto.ItemUpdateRequest;
import com.barangay.drrm.dto.StockAdjustmentRequest;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ArchivedItemRecord;
import com.barangay.drrm.model.ItemCategory;
import com.barangay.drrm.model.ItemStatus;
import com.barangay.drrm.service.InventoryService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/inventory/items")

public class InventoryItemController {

    private final InventoryService inventoryService;

    public InventoryItemController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InventoryItem> createItem(@RequestBody ItemCreateRequest request) {
        InventoryItem item = inventoryService.createItem(request);
        return new ResponseEntity<>(item, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<InventoryItem>> getAllItems(
            @RequestParam(required = false) ItemCategory category,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String sort,
            @RequestParam(defaultValue = "asc") String dir,
            // Status group order: "out-first" (Out, Low, In) or "in-first" (In, Low, Out). Expired is always first.
            @RequestParam(defaultValue = "out-first") String groupOrder) {
        // sort (within each status group): expiration (default), name, quantity, category, status, sku, newest
        return ResponseEntity.ok(inventoryService.getAllItems(category, status, search, sort, dir, groupOrder));
    }

    @GetMapping("/archived")
    public ResponseEntity<List<InventoryItem>> getArchivedItems() {
        return ResponseEntity.ok(inventoryService.getArchivedItems());
    }

    @GetMapping("/deleted-history")
    public ResponseEntity<List<ArchivedItemRecord>> getDeletedItemHistory() {
        return ResponseEntity.ok(inventoryService.getArchivedItemHistory());
    }

    @GetMapping("/{id}")
    public ResponseEntity<InventoryItem> getItemById(@PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.getItemById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InventoryItem> updateItem(
            @PathVariable Long id,
            @RequestBody ItemUpdateRequest request) {
        return ResponseEntity.ok(inventoryService.updateItem(id, request));
    }

    /** Corrects this row's stock up or down (damage, loss, disposal, miscount). A new supply is a new row: POST /items. */
    @PatchMapping("/{id}/adjust")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<InventoryItem> adjustStock(
            @PathVariable Long id,
            @RequestBody StockAdjustmentRequest request) {
        return ResponseEntity.ok(inventoryService.adjustStock(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteItem(@PathVariable Long id) {
        inventoryService.deleteItem(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/restore")
    public ResponseEntity<InventoryItem> restoreItem(@PathVariable Long id) {
        return ResponseEntity.ok(inventoryService.restoreItem(id));
    }

    @GetMapping("/expiring")
    public ResponseEntity<List<InventoryItem>> getExpiringSoon(
            @RequestParam(defaultValue = "30") int days) {
        return ResponseEntity.ok(inventoryService.getExpiringSoonUsingHeap(days));
    }
}
