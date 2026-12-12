
package com.barangay.drrm.repository;

import com.barangay.drrm.model.ReliefRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReliefRequestRepository
        extends JpaRepository<ReliefRequest, Long> {

    boolean existsByReferenceNumber(String referenceNumber);

    List<ReliefRequest> findByUserIdOrderBySubmittedAtDesc(UUID userId);
}
