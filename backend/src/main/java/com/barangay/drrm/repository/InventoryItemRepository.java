package com.barangay.drrm.repository;

import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemCategory;
import com.barangay.drrm.model.ItemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {

    Optional<InventoryItem> findBySku(String sku);

    boolean existsBySku(String sku);

    List<InventoryItem> findByCategory(ItemCategory category);

    List<InventoryItem> findByStatus(ItemStatus status);

    @Query("SELECT i FROM InventoryItem i WHERE " +
           "LOWER(i.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(i.sku) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(COALESCE(i.supplier, '')) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<InventoryItem> searchItems(@Param("query") String query);

    @Query("SELECT i FROM InventoryItem i WHERE i.expirationDate IS NOT NULL AND i.expirationDate <= :cutoffDate AND i.status != 'EXPIRED'")
    List<InventoryItem> findExpiringSoon(@Param("cutoffDate") LocalDate cutoffDate);

    long countByStatus(ItemStatus status);

    @Query("SELECT COALESCE(SUM(i.quantity), 0) FROM InventoryItem i")
    long sumTotalStockQuantity();
}
