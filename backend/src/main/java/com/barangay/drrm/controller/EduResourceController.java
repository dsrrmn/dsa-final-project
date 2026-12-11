package com.barangay.drrm.controller;

import com.barangay.drrm.model.EducationalResource;
import com.barangay.drrm.service.EduResourceService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/preparedness/resources")
public class EduResourceController {

    private final EduResourceService service;

    public EduResourceController(EduResourceService service) {
        this.service = service;
    }

    // GET all educational resources
    @GetMapping
    public List<EducationalResource> getAllResources() {
        return service.getAllResources();
    }

    // GET educational resources by disaster type
    @GetMapping("/disaster/{disasterType}")
    public List<EducationalResource> getResourcesByDisasterType(
            @PathVariable String disasterType) {

        return service.getResourcesByDisasterType(disasterType);
    }

    // GET a specific educational resource by ID
    @GetMapping("/{id}")
    public EducationalResource getResourceById(
            @PathVariable Long id) {

        return service.getResourceById(id);
    }
}