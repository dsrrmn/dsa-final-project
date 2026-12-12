package com.barangay.drrm.repository;

import com.barangay.drrm.model.DonationItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/** Sponsor donation rows, looked up by the Inventory item they're linked to. */
public interface DonationItemLinkRepository extends JpaRepository<DonationItem, Long> {

    List<DonationItem> findByInventoryItemId(Long inventoryItemId);
}
