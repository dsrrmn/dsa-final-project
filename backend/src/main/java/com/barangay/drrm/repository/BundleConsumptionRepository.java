package com.barangay.drrm.repository;

import com.barangay.drrm.model.BundleConsumption;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BundleConsumptionRepository extends JpaRepository<BundleConsumption, Long> {
    /** Newest first: units are returned in the reverse order they were taken. */
    List<BundleConsumption> findByBundleIdAndComponentItemIdOrderByIdDesc(Long bundleId, Long componentItemId);

    void deleteByBundleId(Long bundleId);
}
