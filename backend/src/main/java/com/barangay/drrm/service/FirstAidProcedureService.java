package com.barangay.drrm.service;

import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.repository.FirstAidProcedureRepo;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class FirstAidProcedureService {

    private final FirstAidProcedureRepo repository;

    public FirstAidProcedureService(FirstAidProcedureRepo repository) {
        this.repository = repository;
    }

    // All active topics in display order (for the First Aid card list)
    public List<FirstAidProcedure> getAllProcedures() {
        return repository.findByIsActiveTrueOrderByDisplayOrderAsc();
    }

    // One active topic with its steps, DO's and DON'Ts (for the popup)
    public Optional<FirstAidProcedure> getProcedureBySlug(String slug) {
        return repository.findBySlugAndIsActiveTrue(slug);
    }
}
