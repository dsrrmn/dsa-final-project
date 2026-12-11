package com.barangay.drrm.service;

import com.barangay.drrm.model.EducationalResource;
import com.barangay.drrm.repository.EduResourceRepo;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class EduResourceService {

    private final EduResourceRepo repository;

    public EduResourceService(EduResourceRepo repository) {
        this.repository = repository;
    }

    // Retrieve all active educational resources
    public List<EducationalResource> getAllResources() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // Retrieve resources belonging to a specific disaster type
    public List<EducationalResource> getResourcesByDisasterType(
            String disasterType) {

        if (disasterType == null || disasterType.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Disaster type is required."
            );
        }

        return repository
            .findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
                disasterType.trim()
            );
    }

    // Retrieve one educational resource using its ID
    public EducationalResource getResourceById(Long id) {

        return repository.findByIdAndIsActiveTrue(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Educational resource not found."
            ));
    }
}