package com.barangay.drrm.service;

import com.barangay.drrm.model.DisasterInformation;
import com.barangay.drrm.repository.DisasterInfoRepo;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DisasterInfoService {

    private final DisasterInfoRepo repository;

    public DisasterInfoService(DisasterInfoRepo repository) {
        this.repository = repository;
    }

    // Retrieve all active disaster information
    public List<DisasterInformation> getAllDisasters() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // Retrieve information about a specific disaster type
    public DisasterInformation getDisasterByType(String disasterType) {

        if (disasterType == null || disasterType.isBlank()) {
            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Disaster type is required."
            );
        }

        return repository
            .findByDisasterTypeIgnoreCaseAndIsActiveTrue(disasterType.trim())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Disaster information not found."
            ));
    }
}