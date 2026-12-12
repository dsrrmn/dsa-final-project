package com.barangay.drrm.repository;

import com.barangay.drrm.model.Bundle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface BundleRepository extends JpaRepository<Bundle, Long> {
    boolean existsByBundleCode(String bundleCode);

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    /** Active (not archived) bundles. */
    java.util.List<Bundle> findAllByArchivedAtIsNull();

    /** Archived bundles, most recently archived first. */
    java.util.List<Bundle> findAllByArchivedAtIsNotNullOrderByArchivedAtDesc();

    boolean existsByNameIgnoreCaseAndArchivedAtIsNull(String name);

    boolean existsByNameIgnoreCaseAndIdNotAndArchivedAtIsNull(String name, Long id);
}
