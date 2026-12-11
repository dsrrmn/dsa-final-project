package com.barangay.drrm.repository;

import com.barangay.drrm.model.InventoryAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InventoryAlertRepository extends JpaRepository<InventoryAlert, Long> {

    /** Open alerts (condition still true), newest first. */
    List<InventoryAlert> findAllByResolvedAtIsNullOrderByCreatedAtDesc();

    /** Every alert, newest first (history). */
    List<InventoryAlert> findAllByOrderByCreatedAtDesc();

    /** Open alerts not delivered yet, oldest first, for the notifier to retry. */
    List<InventoryAlert> findAllByResolvedAtIsNullAndSentAtIsNullOrderByCreatedAtAsc();
}
