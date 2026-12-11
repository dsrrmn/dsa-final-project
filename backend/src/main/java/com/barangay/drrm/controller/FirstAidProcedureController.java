package com.barangay.drrm.controller;

import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.service.FirstAidProcedureService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/first-aid")
public class FirstAidProcedureController {

    private final FirstAidProcedureService service;

    public FirstAidProcedureController(FirstAidProcedureService service) {
        this.service = service;
    }

    // GET /api/first-aid -> all active topics, in display order
    @GetMapping
    public List<FirstAidProcedure> getAllProcedures() {
        return service.getAllProcedures();
    }

    // GET /api/first-aid/{slug} -> one topic for the popup, 404 if not found
    @GetMapping("/{slug}")
    public ResponseEntity<FirstAidProcedure> getProcedure(@PathVariable String slug) {
        return service.getProcedureBySlug(slug)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}