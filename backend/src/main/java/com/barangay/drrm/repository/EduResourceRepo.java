package com.barangay.drrm.repository;

import com.barangay.drrm.model.EducationalResource;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EduResourceRepo
        extends JpaRepository<EducationalResource, Long> {

    // Retrieve all active educational resources
    List<EducationalResource>
    findByIsActiveTrueOrderByDisplayOrderAsc();

    // Retrieve resources belonging to a disaster category
    List<EducationalResource>
    findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
            String disasterType
    );

    // Retrieve a specific active resource
    Optional<EducationalResource>
    findByIdAndIsActiveTrue(Long id);

}
