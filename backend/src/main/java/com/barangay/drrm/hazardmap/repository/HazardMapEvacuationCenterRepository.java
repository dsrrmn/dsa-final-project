package com.barangay.drrm.hazardmap.repository;

import com.barangay.drrm.model.EvacuationCenter;
import org.springframework.data.jpa.repository.JpaRepository;

/** Read-only access to existing evacuation centers, used to mark them on the exported map. */
public interface HazardMapEvacuationCenterRepository extends JpaRepository<EvacuationCenter, Long> {
}
