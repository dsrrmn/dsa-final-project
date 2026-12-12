package com.barangay.drrm.repository;

import com.barangay.drrm.model.GoBagItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface GoBagItemRepo
        extends JpaRepository<GoBagItem, Long> {

    // Active checklist items in the order they should appear
    List<GoBagItem> findByIsActiveTrueOrderByDisplayOrderAsc();
}