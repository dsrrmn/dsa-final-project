package com.barangay.drrm.repository;

import com.barangay.drrm.model.Bundle;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

/**
 * Ready-bundle stock used by the relief queue. Kept separate from the inventory team's BundleRepository.
 */
public interface ReliefBundleStockRepository extends Repository<Bundle, Long> {

    /**
     * Takes one ready bundle in a single SQL statement: "only if at least one is left".
     * Returns 1 if a bundle was taken, 0 if none were left. Two admins clicking Claim at the same
     * moment can't both take the last bundle, because the database checks and subtracts together.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("update Bundle b set b.assembledCount = b.assembledCount - 1 where b.id = :id and b.assembledCount > 0")
    int takeOne(@Param("id") Long id);
}
