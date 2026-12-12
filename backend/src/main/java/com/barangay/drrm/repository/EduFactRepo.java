package com.barangay.drrm.repository;

import com.barangay.drrm.model.EducationalFact;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EduFactRepo
        extends JpaRepository<EducationalFact, Long> {

    // Retrieve all active educational facts
    List<EducationalFact>
    findByIsActiveTrueOrderByDisplayOrderAsc();

    // Retrieve educational facts by disaster category
    List<EducationalFact>
    findByDisasterTypeIgnoreCaseAndIsActiveTrueOrderByDisplayOrderAsc(
            String disasterType
    );

    // Retrieve an individual educational fact
    Optional<EducationalFact>
    findByIdAndIsActiveTrue(Long id);

}
