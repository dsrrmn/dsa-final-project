package com.barangay.drrm.repository;

import com.barangay.drrm.model.ReliefDistribution;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ReliefDistributionRepository
        extends JpaRepository<ReliefDistribution, Long> {
}
