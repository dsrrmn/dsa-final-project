
package com.barangay.drrm.controller;

import com.barangay.drrm.model.AwarenessFactResponse;
import com.barangay.drrm.service.EduFactService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preparedness/facts")
public class EduFactController {

    private final EduFactService service;

    public EduFactController(EduFactService service) {
        this.service = service;
    }

    // GET all active educational facts
    @GetMapping
    public List<AwarenessFactResponse> getAllFacts() {
        return service.getAllFacts();
    }

    // GET educational facts by disaster type
    @GetMapping("/disaster/{disasterType}")
    public List<AwarenessFactResponse> getFactsByDisasterType(
            @PathVariable String disasterType) {

        return service.getFactsByDisasterType(disasterType);
    }

    // GET a specific educational fact by ID
    @GetMapping("/{id}")
    public AwarenessFactResponse getFactById(
            @PathVariable Long id) {

        return service.getFactById(id);
    }
}
