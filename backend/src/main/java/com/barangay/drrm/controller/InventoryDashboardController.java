package com.barangay.drrm.controller;

import com.barangay.drrm.dsa.RestockUrgencyHeap;
import com.barangay.drrm.dto.DashboardSummaryResponse;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.StockTransaction;
import com.barangay.drrm.service.InventoryService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/v1/inventory")

public class InventoryDashboardController {

    private final InventoryService inventoryService;

    public InventoryDashboardController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/dashboard/summary")
    public ResponseEntity<DashboardSummaryResponse> getDashboardSummary() {
        return ResponseEntity.ok(inventoryService.getDashboardSummary());
    }

    @GetMapping("/dashboard/restock-queue")
    public ResponseEntity<List<RestockUrgencyHeap.RestockAlert>> getRestockQueue() {
        return ResponseEntity.ok(inventoryService.getRestockQueue());
    }

    @GetMapping("/transactions/recent")
    @PreAuthorize("hasAnyRole('ADMIN', 'MAYOR')")
    public ResponseEntity<List<StockTransaction>> getRecentTransactions() {
        return ResponseEntity.ok(inventoryService.getRecentTransactions());
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasAnyRole('ADMIN', 'MAYOR')")
    public ResponseEntity<List<StockTransaction>> getAllTransactions() {
        return ResponseEntity.ok(inventoryService.getAllTransactions());
    }

    @GetMapping("/search/trie")
    public ResponseEntity<List<InventoryItem>> searchWithTrie(@RequestParam String q) {
        return ResponseEntity.ok(inventoryService.searchWithTrie(q));
    }

    @GetMapping("/export/excel")
    @PreAuthorize("hasAnyRole('ADMIN', 'MAYOR')")
    public ResponseEntity<byte[]> exportExcel() {
        byte[] xlsxBytes = inventoryService.exportToExcel();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"barangay_inventory.xlsx\"")
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(xlsxBytes);
    }

    @GetMapping("/export/csv")
    @PreAuthorize("hasAnyRole('ADMIN', 'MAYOR')")
    public ResponseEntity<byte[]> exportCsv() {
        String csvContent = inventoryService.exportToCsv();
        byte[] csvBytes = csvContent.getBytes(StandardCharsets.UTF_8);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"barangay_inventory.csv\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvBytes);
    }
}
