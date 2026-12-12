package com.barangay.drrm.repository;

import com.barangay.drrm.model.BundleItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface BundleItemRepository extends JpaRepository<BundleItem, Long> {
    void deleteByItemId(Long itemId);
}
