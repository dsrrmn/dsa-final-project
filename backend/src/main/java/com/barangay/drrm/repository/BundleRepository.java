package com.barangay.drrm.repository;

import com.barangay.drrm.model.Bundle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BundleRepository extends JpaRepository<Bundle, Long> {

    Optional<Bundle> findByBundleCode(String bundleCode);

    boolean existsByBundleCode(String bundleCode);
}
