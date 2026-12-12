
package com.barangay.drrm.controller;

import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.model.DisasterGuideResponse;
import com.barangay.drrm.service.InformationCenterService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preparedness")
public class InformationCenterController {

    private final InformationCenterService service;

    public InformationCenterController(
            InformationCenterService service) {
        this.service = service;
    }

    // GET all active preparedness guide records
    @GetMapping("/guides")
    public List<InformationCenter> getAllGuides() {
        return service.getAllGuides();
    }

    // GET a complete guide for a specific disaster
    @GetMapping("/guides/{disasterType}")
    public DisasterGuideResponse getGuideByDisasterType(
            @PathVariable String disasterType) {

        return service.getGuideByDisasterType(disasterType);
    }

    // Search and filter preparedness guide records
    @GetMapping("/guides/search")
    public List<InformationCenter> searchGuides(
            @RequestParam(required = false) String disasterType,
            @RequestParam(required = false) String phase,
            @RequestParam(required = false) String keyword) {

        return service.searchGuides(
                disasterType,
                phase,
                keyword
        );
    }
}
