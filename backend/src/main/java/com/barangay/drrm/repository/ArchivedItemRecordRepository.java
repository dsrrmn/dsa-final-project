package com.barangay.drrm.repository;

import com.barangay.drrm.model.ArchivedItemRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ArchivedItemRecordRepository extends JpaRepository<ArchivedItemRecord, Long> {
    List<ArchivedItemRecord> findAllByOriginalItemIdAndRestoredAtIsNull(Long originalItemId);
}
