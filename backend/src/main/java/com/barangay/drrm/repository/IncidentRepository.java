package com.barangay.drrm.repository;

import com.barangay.drrm.model.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long>, JpaSpecificationExecutor<Incident> {
    Optional<Incident> findByReferenceNumberIgnoreCase(String referenceNumber);

    Optional<Incident> findByQueueingNumberIgnoreCase(String queueingNumber);

    boolean existsByReferenceNumberIgnoreCase(String referenceNumber);

    List<Incident> findAllByOrderByReportedAtDesc();

    List<Incident> findAllByOrderBySeverityScoreDescReportedAtAsc();

    long countByStatusNotIn(Collection<String> terminalStatuses);

    List<Incident> findByUserIdOrderByReportedAtDesc(UUID userId);
}
