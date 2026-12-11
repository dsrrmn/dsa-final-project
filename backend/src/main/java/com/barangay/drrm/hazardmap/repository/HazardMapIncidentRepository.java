package com.barangay.drrm.hazardmap.repository;

import com.barangay.drrm.model.Incident;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;

/**
 * Read-only access to the existing Incident entity for the Disaster Historical Records.
 * Defined inside this module so the Incident Reports subsystem's own code is not touched.
 */
public interface HazardMapIncidentRepository extends JpaRepository<Incident, Long> {

    List<Incident> findByStatusInAndReportedAtBetweenOrderByReportedAtDesc(
            Collection<String> statuses, OffsetDateTime from, OffsetDateTime to, Pageable pageable);
}
