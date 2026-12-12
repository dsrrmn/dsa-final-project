package com.barangay.drrm.controller;

import com.barangay.drrm.dto.DemographicRequest;
import com.barangay.drrm.dto.DemographicResponse;
import com.barangay.drrm.dto.DemographicSummary;
import com.barangay.drrm.dto.RegistrationCountRequest;
import com.barangay.drrm.dto.RegistrationCountResponse;
import com.barangay.drrm.service.DemographicService;
import org.springframework.security.access.prepost.PreAuthorize;
import com.barangay.drrm.service.ResidentRegistrationService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Per-purok population records and barangay-wide totals. */
@RestController
@RequestMapping("/api/demographics")
public class DemographicController {

    private final DemographicService service;
    private final ResidentRegistrationService registrations;

    public DemographicController(DemographicService service, ResidentRegistrationService registrations) {
        this.service = service;
        this.registrations = registrations;
    }

    @GetMapping
    public List<DemographicResponse> list() {
        return service.findAll();
    }

    @GetMapping("/summary")
    public DemographicSummary summary() {
        return service.summary();
    }

    @GetMapping("/{id}")
    public DemographicResponse get(@PathVariable Long id) {
        return service.findById(id);
    }

    // Reading is public (the dashboard shows it to everyone); editing needs a signed-in admin.
    // Records can only be edited here, not added or deleted.
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public DemographicResponse update(@PathVariable Long id, @RequestBody DemographicRequest request) {
        return service.update(id, request);
    }

    // Called by the Register form: adds the new household to the counts. Public, because the person
    // registering is not signed in yet; an email can only be counted once.
    @PostMapping("/registrations")
    @ResponseStatus(HttpStatus.CREATED)
    public RegistrationCountResponse countRegistration(@RequestBody RegistrationCountRequest request) {
        return registrations.register(request);
    }
}
