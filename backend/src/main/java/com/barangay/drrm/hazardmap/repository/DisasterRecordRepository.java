package com.barangay.drrm.hazardmap.repository;

import com.barangay.drrm.hazardmap.model.DisasterRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Communicates with the database for the disaster_records table. */
public interface DisasterRecordRepository extends JpaRepository<DisasterRecord, Long> {

    List<DisasterRecord> findAllByOrderByOccurredOnDescIdDesc();

    boolean existsByZone_Id(Long zoneId);
}
