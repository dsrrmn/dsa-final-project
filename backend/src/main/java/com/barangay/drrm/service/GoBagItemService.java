package com.barangay.drrm.service;

import com.barangay.drrm.model.GoBagItem;
import com.barangay.drrm.repository.GoBagItemRepo;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GoBagItemService {

    private final GoBagItemRepo repository;

    public GoBagItemService(GoBagItemRepo repository) {
        this.repository = repository;
    }

    // All active checklist items in display order
    public List<GoBagItem> getAllItems() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }
}