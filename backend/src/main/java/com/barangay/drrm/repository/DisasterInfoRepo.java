package com.barangay.drrm.repository;

import com.barangay.drrm.model.DisasterInformation;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DisasterInfoRepo
        extends JpaRepository<DisasterInformation, Long> {

    // Retrieve all active disaster information
    List<DisasterInformation>
    findByIsActiveTrueOrderByDisplayOrderAsc();

    // Retrieve information for a specific disaster category
    Optional<DisasterInformation>
    findByDisasterTypeIgnoreCaseAndIsActiveTrue(String disasterType);

}