package com.barangay.drrm.controller;

import com.barangay.drrm.security.AuthenticatedUser;
import com.barangay.drrm.security.SecurityUtils;
import com.barangay.drrm.service.IncidentService;
import com.barangay.drrm.service.IncidentService.CreateIncidentRequest;
import com.barangay.drrm.service.IncidentService.EvidenceDownload;
import com.barangay.drrm.service.IncidentService.FollowUpRequest;
import com.barangay.drrm.service.IncidentService.IncidentMetadataResponse;
import com.barangay.drrm.service.IncidentService.IncidentNotFoundException;
import com.barangay.drrm.service.IncidentService.IncidentResponse;
import com.barangay.drrm.service.IncidentService.IncidentSummaryResponse;
import com.barangay.drrm.service.IncidentService.IncidentValidationException;
import com.barangay.drrm.service.IncidentService.SosIncidentRequest;
import com.barangay.drrm.service.IncidentService.UpdateIncidentStatusRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartFile;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/incidents")
public class IncidentController {

    private static final Logger log = LoggerFactory.getLogger(IncidentController.class);

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    @GetMapping
    public ResponseEntity<List<IncidentResponse>> listIncidents(
            @RequestParam(value = "scope", required = false) String scope,
            @RequestParam(value = "status", required = false) String status,
            @RequestParam(value = "category", required = false) String category,
            @RequestParam(value = "priority", required = false) String priority,
            @RequestParam(value = "q", required = false) String q,
            @RequestParam(value = "view", defaultValue = "public") String view) {
        if (SecurityUtils.isAdminOrMayor()) {
            return ResponseEntity.ok(incidentService.getIncidents(scope, status, category, priority, q, view, null));
        }
        // Residents see only the reports they filed, with their own details; signed-out visitors see none.
        UUID userId = SecurityUtils.currentUser().map(AuthenticatedUser::userId).orElse(null);
        return ResponseEntity.ok(userId == null
                ? List.of()
                : incidentService.getIncidents(scope, status, category, priority, q, "admin", userId));
    }

    @GetMapping("/triage")
    @PreAuthorize("hasAnyRole('ADMIN', 'MAYOR')")
    public ResponseEntity<List<IncidentResponse>> getTriageQueue() {
        return ResponseEntity.ok(incidentService.getTriageQueue());
    }

    @GetMapping("/summary")
    public ResponseEntity<IncidentSummaryResponse> getSummary() {
        return ResponseEntity.ok(incidentService.getSummary());
    }

    @GetMapping("/metadata")
    public ResponseEntity<IncidentMetadataResponse> getMetadata() {
        return ResponseEntity.ok(incidentService.getIncidentMetadata());
    }

    @GetMapping("/{identifier}")
    public ResponseEntity<IncidentResponse> getIncident(
            @PathVariable("identifier") String identifier,
            @RequestParam(value = "view", defaultValue = "public") String view) {
        UUID requesterId = SecurityUtils.currentUser().map(AuthenticatedUser::userId).orElse(null);
        return ResponseEntity.ok(incidentService.getIncident(identifier, view, requesterId, SecurityUtils.isAdminOrMayor()));
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<IncidentResponse> createIncidentJson(@RequestBody CreateIncidentRequest request) {
        UUID userId = SecurityUtils.currentUser().map(AuthenticatedUser::userId).orElse(null);
        IncidentResponse created = incidentService.createIncident(request, List.of(), userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IncidentResponse> createIncidentMultipart(
            @RequestPart("report") CreateIncidentRequest request,
            @RequestPart(value = "files", required = false) List<MultipartFile> files) {
        UUID userId = SecurityUtils.currentUser().map(AuthenticatedUser::userId).orElse(null);
        IncidentResponse created = incidentService.createIncident(request, files, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/sos")
    public ResponseEntity<IncidentResponse> triggerSos(@RequestBody(required = false) SosIncidentRequest request) {
        UUID userId = SecurityUtils.currentUser().map(AuthenticatedUser::userId).orElse(null);
        IncidentResponse created = incidentService.createSosIncident(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
    @PostMapping("/{identifier}/follow-up")
    public ResponseEntity<IncidentResponse> addFollowUp(
            @PathVariable String identifier,
            @RequestBody FollowUpRequest request) {
        AuthenticatedUser caller = SecurityUtils.currentUser().orElse(null);
        return ResponseEntity.ok(incidentService.addFollowUp(identifier, request, caller));
    }

    @PostMapping(value = "/{identifier}/evidence", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<IncidentResponse> uploadEvidence(
            @PathVariable String identifier,
            @RequestParam("files") List<MultipartFile> files) {
        AuthenticatedUser caller = SecurityUtils.currentUser().orElse(null);
        return ResponseEntity.ok(incidentService.uploadEvidence(identifier, files, caller));
    }

    @GetMapping("/{identifier}/evidence/{attachmentId}")
    public ResponseEntity<Resource> downloadEvidence(
            @PathVariable String identifier,
            @PathVariable String attachmentId) {
        EvidenceDownload download = incidentService.loadEvidenceFile(identifier, attachmentId);
        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;
        try {
            mediaType = MediaType.parseMediaType(download.contentType());
        } catch (IllegalArgumentException ignored) {
        }
        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + download.fileName() + "\"")
                .body(download.resource());
    }

    @PatchMapping("/{identifier}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IncidentResponse> patchStatus(
            @PathVariable String identifier,
            @RequestBody UpdateIncidentStatusRequest request) {
        return ResponseEntity.ok(incidentService.updateIncidentStatus(identifier, request));
    }

    @PutMapping("/{identifier}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<IncidentResponse> putStatus(
            @PathVariable String identifier,
            @RequestBody UpdateIncidentStatusRequest request) {
        return ResponseEntity.ok(incidentService.updateIncidentStatus(identifier, request));
    }

    @DeleteMapping("/{identifier}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteIncident(@PathVariable("identifier") String identifier) {
        incidentService.deleteIncident(identifier);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(IncidentNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleNotFound(IncidentNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(errorBody(HttpStatus.NOT_FOUND, ex.getMessage()));
    }

    @ExceptionHandler(IncidentValidationException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(IncidentValidationException ex) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorBody(HttpStatus.BAD_REQUEST, ex.getMessage()));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUpload(MaxUploadSizeExceededException ex) {
        return ResponseEntity.status(HttpStatus.CONTENT_TOO_LARGE)
                .body(errorBody(HttpStatus.CONTENT_TOO_LARGE, "Uploaded evidence exceeds the 50MB maximum file size limit."));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleUnexpected(Exception ex) {
        log.error("Unhandled error in IncidentController", ex);
        Throwable root = ex;
        while (root.getCause() != null && root.getCause() != root) {
            root = root.getCause();
        }
        String detail = root.getMessage() != null ? root.getMessage() : ex.getClass().getSimpleName();
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(errorBody(HttpStatus.INTERNAL_SERVER_ERROR, detail));
    }

    private static Map<String, Object> errorBody(HttpStatus status, String message) {
        return Map.of(
                "timestamp", OffsetDateTime.now().toString(),
                "status", status.value(),
                "error", status.getReasonPhrase(),
                "message", message != null ? message : "Request failed"
        );
    }
}
