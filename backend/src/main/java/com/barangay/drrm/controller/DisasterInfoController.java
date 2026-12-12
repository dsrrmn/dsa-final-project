package com.barangay.drrm.controller;

import com.barangay.drrm.model.DisasterInformation;
import com.barangay.drrm.service.DisasterInfoService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preparedness/disasters")
public class DisasterInfoController {

    private final DisasterInfoService service;

    public DisasterInfoController(DisasterInfoService service) {
        this.service = service;
    }

    // GET all available disaster information
    @GetMapping
    public List<DisasterInformation> getAllDisasters() {
        return service.getAllDisasters();
    }

    // GET information about a specific disaster type
    @GetMapping("/{disasterType}")
    public DisasterInformation getDisasterByType(
            @PathVariable String disasterType) {

        return service.getDisasterByType(disasterType);
    }
}