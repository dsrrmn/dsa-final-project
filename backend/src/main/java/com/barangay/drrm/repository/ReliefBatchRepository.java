package com.barangay.drrm.repository;

import com.barangay.drrm.model.ReliefBatch;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReliefBatchRepository extends JpaRepository<ReliefBatch, Long> {

    /** The newest batch (the current one). */
    Optional<ReliefBatch> findTopByOrderByBatchNumberDesc();
}
