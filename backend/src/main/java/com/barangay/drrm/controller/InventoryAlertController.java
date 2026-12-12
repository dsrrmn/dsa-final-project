package com.barangay.drrm.controller;

import com.barangay.drrm.model.InventoryAlert;
import com.barangay.drrm.service.InventoryAlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Inventory alerts for the mayor: out of stock, low stock, expired and expiring supplies. */
@RestController
@RequestMapping("/api/v1/inventory/alerts")
public class InventoryAlertController {

    private final InventoryAlertService alertService;

    public InventoryAlertController(InventoryAlertService alertService) {
        this.alertService = alertService;
    }

    /** Open alerts, newest first; includeResolved=true lists the history too. */
    @GetMapping
    public ResponseEntity<List<InventoryAlert>> getAlerts(
            @RequestParam(name = "includeResolved", defaultValue = "false") boolean includeResolved) {
        return ResponseEntity.ok(alertService.getAlerts(includeResolved));
    }

    /** Marks an alert as seen. */
    @PostMapping("/{id}/acknowledge")
    public ResponseEntity<InventoryAlert> acknowledge(@PathVariable Long id) {
        return ResponseEntity.ok(alertService.acknowledge(id));
    }

    /** Runs the check now instead of waiting for the schedule. */
    @PostMapping("/check")
    public ResponseEntity<InventoryAlertService.CheckResult> checkNow() {
        return ResponseEntity.ok(alertService.checkNow());
    }
}
