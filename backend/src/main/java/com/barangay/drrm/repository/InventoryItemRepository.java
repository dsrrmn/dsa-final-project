package com.barangay.drrm.repository;

import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemCategory;
import com.barangay.drrm.model.ItemStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;
import jakarta.persistence.LockModeType;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;

@Repository
public interface InventoryItemRepository extends JpaRepository<InventoryItem, Long> {

    Optional<InventoryItem> findBySku(String sku);

    List<InventoryItem> findAllByDeletedFalse();
    List<InventoryItem> findAllByDeletedTrue();

    Optional<InventoryItem> findByIdAndDeletedFalse(Long id);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM InventoryItem i WHERE i.id = :id AND i.deleted = false")
    Optional<InventoryItem> findForUpdateById(@Param("id") Long id);

    /**
     * Updates only the product-level columns of a row, so a concurrent stock change to that row is
     * never overwritten (a full save would write back the quantity it read earlier).
     */
    @Modifying
    @Transactional
    @Query("UPDATE InventoryItem i SET i.productUsableStock = :total, i.lowStockThreshold = :threshold, i.status = :status WHERE i.id = :id")
    int updateProductColumns(@Param("id") Long id, @Param("total") Integer total, @Param("threshold") Integer threshold,
                             @Param("status") ItemStatus status);

    /** Active items with this category and name; InventoryService compares the rest of the product identity. */
    List<InventoryItem> findByDeletedFalseAndCategoryAndNameIgnoreCase(ItemCategory category, String name);

    /**
     * Drops the CHECK constraints Hibernate generated for enum columns when the tables were first
     * created. ddl-auto=update never updates them, so new enum values (e.g. HYGIENE_SUPPLIES, ARCHIVED)
     * would be rejected on insert. Only loosens the schema; the Java enums still restrict the values.
     * Run at startup; split into one statement per call.
     */
    @Modifying
    @Transactional
    @Query(value = "ALTER TABLE inventory_items DROP CONSTRAINT IF EXISTS inventory_items_category_check", nativeQuery = true)
    void dropItemCategoryCheck();

    /** See {@link #dropItemCategoryCheck()}. */
    @Modifying
    @Transactional
    @Query(value = "ALTER TABLE inventory_items DROP CONSTRAINT IF EXISTS inventory_items_status_check", nativeQuery = true)
    void dropItemStatusCheck();

    /** See {@link #dropItemCategoryCheck()}. */
    @Modifying
    @Transactional
    @Query(value = "ALTER TABLE inventory_category_options DROP CONSTRAINT IF EXISTS inventory_category_options_category_check", nativeQuery = true)
    void dropCategoryOptionCategoryCheck();

    /** See {@link #dropItemCategoryCheck()}. */
    @Modifying
    @Transactional
    @Query(value = "ALTER TABLE deleted_inventory_items DROP CONSTRAINT IF EXISTS deleted_inventory_items_category_check", nativeQuery = true)
    void dropArchivedItemCategoryCheck();

    boolean existsBySku(String sku);

    List<InventoryItem> findByCategory(ItemCategory category);

    List<InventoryItem> findByStatus(ItemStatus status);

    @Query("SELECT i FROM InventoryItem i WHERE i.deleted = false AND (" +
           "LOWER(i.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(i.sku) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(COALESCE(i.supplier, '')) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(COALESCE(i.brand, '')) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(COALESCE(i.productType, '')) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<InventoryItem> searchItems(@Param("query") String query);

    @Query("SELECT i FROM InventoryItem i WHERE i.deleted = false AND i.expirationDate IS NOT NULL " +
           "AND i.expirationDate <= :cutoffDate AND i.expirationDate > CURRENT_DATE")
    List<InventoryItem> findExpiringSoon(@Param("cutoffDate") LocalDate cutoffDate);

    long countByStatus(ItemStatus status);

    long countByStatusAndDeletedFalse(ItemStatus status);

    long countByDeletedFalse();

    @Query("SELECT COALESCE(SUM(i.quantity), 0) FROM InventoryItem i WHERE i.deleted = false")
    long sumTotalStockQuantity();

    /**
     * DEPLOYED was removed from ItemStatus. Rows that still hold it would fail to load, so this rewrites
     * them with plain SQL before any entity is read. Run once at startup.
     */
    @Modifying
    @Transactional
    @Query(value = "UPDATE inventory_items SET status = CASE WHEN quantity IS NULL OR quantity <= 0 " +
           "THEN 'OUT_OF_STOCK' ELSE 'AVAILABLE' END WHERE status = 'DEPLOYED'", nativeQuery = true)
    int clearRemovedDeployedStatus();
}
