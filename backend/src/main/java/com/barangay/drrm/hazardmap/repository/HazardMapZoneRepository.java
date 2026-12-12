package com.barangay.drrm.hazardmap.repository;

import com.barangay.drrm.hazardmap.model.HazardMapZone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Communicates with the database for the hazard_map_zones table. */
public interface HazardMapZoneRepository extends JpaRepository<HazardMapZone, Long> {

    List<HazardMapZone> findAllByOrderByNameAscIdAsc();
}
