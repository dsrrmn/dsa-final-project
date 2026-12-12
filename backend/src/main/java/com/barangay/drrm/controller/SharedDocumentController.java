package com.barangay.drrm.controller;

import com.barangay.drrm.model.SharedDocument;
import com.barangay.drrm.repository.SharedDocumentRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;
import java.util.Set;

/**
 * Admin evacuation and hazard zone edits, so residents on other devices see them.
 * shortcut: each document is saved whole and the last save wins; give centers and zones
 * their own rows if two admins ever edit at the same time.
 */
@RestController
@RequestMapping("/api/shared")
public class SharedDocumentController {

    /** Same names as the browser storage keys in frontend/src/lib. */
    private static final Set<String> KEYS = Set.of(
            "evacuation-centers-records-v1", "evacuation-centers-added-v1", "hazard-zones-v1");
    private static final int MAX_LENGTH = 500_000;

    private final SharedDocumentRepository repository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    public SharedDocumentController(SharedDocumentRepository repository) {
        this.repository = repository;
    }

    /** {saved:false} when nobody has saved yet; otherwise the value, which is null after a reset. */
    @GetMapping("/{key}")
    public Map<String, Object> read(@PathVariable String key) throws JsonProcessingException {
        requireKnown(key);
        SharedDocument document = repository.findById(key).orElse(null);
        if (document == null) return Map.of("saved", false);
        return Map.of("saved", true, "value", objectMapper.readTree(document.getBody()));
    }

    @PutMapping("/{key}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> save(@PathVariable String key, @RequestBody String body) {
        requireKnown(key);
        if (body.length() > MAX_LENGTH) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Too much data to save.");
        try {
            JsonNode value = objectMapper.readTree(body);
            if (!value.isObject() && !value.isArray() && !value.isNull()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Expected a JSON object, list or null.");
            }
            repository.save(new SharedDocument(key, objectMapper.writeValueAsString(value)));
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "That is not valid JSON.");
        }
        return ResponseEntity.noContent().build();
    }

    private static void requireKnown(String key) {
        if (!KEYS.contains(key)) throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Unknown document.");
    }
}
