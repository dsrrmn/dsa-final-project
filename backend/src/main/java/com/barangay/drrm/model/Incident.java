package com.barangay.drrm.model;

import com.barangay.drrm.security.AesGcmAttributeConverter;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Embeddable;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "incidents")
public class Incident {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_number", unique = true)
    private String referenceNumber;

    @Column(name = "queueing_number")
    private String queueingNumber;

    @Column(name = "category", nullable = false)
    private String category;

    @Column(name = "priority")
    private String priority;

    @Column(name = "severity_score", nullable = false)
    private Integer severityScore;

    @Column(name = "sla_target")
    private String slaTarget;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "visible_hazards", columnDefinition = "TEXT")
    private String visibleHazards;

    @Column(name = "estimated_affected_people")
    private Integer estimatedAffectedPeople;

    @Column(name = "reporter_name")
    private String reporterName;

    @Column(name = "reporter_first_name")
    private String reporterFirstName;

    @Column(name = "reporter_middle_name")
    private String reporterMiddleName;

    @Column(name = "reporter_last_name")
    private String reporterLastName;

    @Column(name = "reporter_suffix")
    private String reporterSuffix;

    @Column(name = "reporter_affiliation")
    private String reporterAffiliation;

    @Convert(converter = AesGcmAttributeConverter.class)
    @Column(name = "reporter_contact", length = 512)
    private String reporterContact;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private UserProfile user;

    @Column(name = "keep_confidential")
    private Boolean keepConfidential = false;

    @Column(name = "status", nullable = false)
    private String status = "PENDING";

    @Column(name = "latitude", nullable = false)
    private Double latitude;

    @Column(name = "longitude", nullable = false)
    private Double longitude;

    @Column(name = "gps_accuracy_meters")
    private Double gpsAccuracyMeters;

    @Column(name = "purok")
    private String purok;

    @Column(name = "street_landmark", columnDefinition = "TEXT")
    private String streetLandmark;

    @Column(name = "location_text", columnDefinition = "TEXT")
    private String locationText;

    /** Specific incident picked under the category, e.g. "Trapped Individuals" or the reporter's custom issue. */
    @Column(name = "sub_category")
    private String subCategory;

    @Column(name = "observed_at")
    private OffsetDateTime observedAt;

    @Column(name = "authorities_notified")
    private Boolean authoritiesNotified = false;

    @Column(name = "authorities_notified_detail")
    private String authoritiesNotifiedDetail;

    @Column(name = "is_sos")
    private Boolean isSos = false;

    @Column(name = "assigned_response_unit")
    private String assignedResponseUnit;

    @Column(name = "assigned_officer_name")
    private String assignedOfficerName;

    @Column(name = "dispatch_update", columnDefinition = "TEXT")
    private String dispatchUpdate;

    @Column(name = "weather_linked")
    private Boolean weatherLinked = false;

    @Column(name = "weather_location")
    private String weatherLocation;

    @Column(name = "weather_condition")
    private String weatherCondition;

    @Column(name = "weather_temp_c")
    private Double weatherTempC;

    @Column(name = "weather_wind_kph")
    private Double weatherWindKph;

    @Column(name = "weather_rainfall_mm")
    private Double weatherRainfallMm;

    @Column(name = "weather_observed_at")
    private OffsetDateTime weatherObservedAt;

    @Column(name = "weather_summary", columnDefinition = "TEXT")
    private String weatherSummary;

    @Column(name = "admin_notes", columnDefinition = "TEXT")
    private String adminNotes;

    @Column(name = "reported_at", nullable = false)
    private OffsetDateTime reportedAt;

    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "incident_hazard_tags", joinColumns = @JoinColumn(name = "incident_id"))
    @OrderColumn(name = "sort_order")
    @Column(name = "tag")
    private List<String> hazardTags = new ArrayList<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "incident_evidence", joinColumns = @JoinColumn(name = "incident_id"))
    @OrderColumn(name = "sort_order")
    private List<EvidenceAttachment> evidenceFiles = new ArrayList<>();

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "incident_timeline", joinColumns = @JoinColumn(name = "incident_id"))
    @OrderColumn(name = "sort_order")
    private List<TimelineEntry> timeline = new ArrayList<>();

    public Incident() {
        OffsetDateTime now = OffsetDateTime.now();
        this.reportedAt = now;
        this.updatedAt = now;
    }

    public Incident(String category, Integer severityScore, String description,
                    String reporterName, String reporterContact, String status,
                    Double latitude, Double longitude, OffsetDateTime reportedAt) {
        this.category = category;
        this.severityScore = severityScore;
        this.description = description;
        this.reporterName = reporterName;
        this.reporterContact = reporterContact;
        this.status = status != null ? status : "PENDING";
        this.latitude = latitude;
        this.longitude = longitude;
        this.reportedAt = reportedAt != null ? reportedAt : OffsetDateTime.now();
        this.updatedAt = this.reportedAt;
    }

    @PrePersist
    protected void onPrePersist() {
        OffsetDateTime now = OffsetDateTime.now();
        if (this.status == null || this.status.isBlank()) {
            this.status = "PENDING";
        }
        if (this.reportedAt == null) {
            this.reportedAt = now;
        }
        if (this.updatedAt == null) {
            this.updatedAt = now;
        }
        if (this.keepConfidential == null) {
            this.keepConfidential = false;
        }
        if (this.authoritiesNotified == null) {
            this.authoritiesNotified = false;
        }
        if (this.isSos == null) {
            this.isSos = false;
        }
        if (this.latitude == null) {
            this.latitude = 0.0;
        }
        if (this.longitude == null) {
            this.longitude = 0.0;
        }
    }

    @PreUpdate
    protected void onPreUpdate() {
        this.updatedAt = OffsetDateTime.now();
    }

    public void addTimelineEntry(String status, String eventType, String note, String actor) {
        if (this.timeline == null) {
            this.timeline = new ArrayList<>();
        }
        this.timeline.add(new TimelineEntry(status, eventType, note, actor, OffsetDateTime.now()));
    }

    public void addEvidenceAttachment(EvidenceAttachment attachment) {
        if (this.evidenceFiles == null) {
            this.evidenceFiles = new ArrayList<>();
        }
        this.evidenceFiles.add(attachment);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getReferenceNumber() {
        return referenceNumber;
    }

    public void setReferenceNumber(String referenceNumber) {
        this.referenceNumber = referenceNumber;
    }

    public String getQueueingNumber() {
        return queueingNumber;
    }

    public void setQueueingNumber(String queueingNumber) {
        this.queueingNumber = queueingNumber;
    }

    public String getCategory() {
        return category;
    }

    public void setCategory(String category) {
        this.category = category;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    public Integer getSeverityScore() {
        return severityScore;
    }

    public void setSeverityScore(Integer severityScore) {
        this.severityScore = severityScore;
    }

    public String getSlaTarget() {
        return slaTarget;
    }

    public void setSlaTarget(String slaTarget) {
        this.slaTarget = slaTarget;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getVisibleHazards() {
        return visibleHazards;
    }

    public void setVisibleHazards(String visibleHazards) {
        this.visibleHazards = visibleHazards;
    }

    public Integer getEstimatedAffectedPeople() {
        return estimatedAffectedPeople;
    }

    public void setEstimatedAffectedPeople(Integer estimatedAffectedPeople) {
        this.estimatedAffectedPeople = estimatedAffectedPeople;
    }

    public String getReporterName() {
        return reporterName;
    }

    public void setReporterName(String reporterName) {
        this.reporterName = reporterName;
    }

    public String getReporterFirstName() {
        return reporterFirstName;
    }

    public void setReporterFirstName(String reporterFirstName) {
        this.reporterFirstName = reporterFirstName;
    }

    public String getReporterMiddleName() {
        return reporterMiddleName;
    }

    public void setReporterMiddleName(String reporterMiddleName) {
        this.reporterMiddleName = reporterMiddleName;
    }

    public String getReporterLastName() {
        return reporterLastName;
    }

    public void setReporterLastName(String reporterLastName) {
        this.reporterLastName = reporterLastName;
    }

    public String getReporterSuffix() {
        return reporterSuffix;
    }

    public void setReporterSuffix(String reporterSuffix) {
        this.reporterSuffix = reporterSuffix;
    }

    public String getReporterAffiliation() {
        return reporterAffiliation;
    }

    public void setReporterAffiliation(String reporterAffiliation) {
        this.reporterAffiliation = reporterAffiliation;
    }

    public String getReporterContact() {
        return reporterContact;
    }

    public void setReporterContact(String reporterContact) {
        this.reporterContact = reporterContact;
    }

    public UserProfile getUser() {
        return user;
    }

    public void setUser(UserProfile user) {
        this.user = user;
    }

    public Boolean getKeepConfidential() {
        return keepConfidential;
    }

    public void setKeepConfidential(Boolean keepConfidential) {
        this.keepConfidential = keepConfidential;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public Double getGpsAccuracyMeters() {
        return gpsAccuracyMeters;
    }

    public void setGpsAccuracyMeters(Double gpsAccuracyMeters) {
        this.gpsAccuracyMeters = gpsAccuracyMeters;
    }

    public String getPurok() {
        return purok;
    }

    public void setPurok(String purok) {
        this.purok = purok;
    }

    public String getStreetLandmark() {
        return streetLandmark;
    }

    public void setStreetLandmark(String streetLandmark) {
        this.streetLandmark = streetLandmark;
    }

    public String getLocationText() {
        return locationText;
    }

    public void setLocationText(String locationText) {
        this.locationText = locationText;
    }

    public String getSubCategory() {
        return subCategory;
    }

    public void setSubCategory(String subCategory) {
        this.subCategory = subCategory;
    }

    public OffsetDateTime getObservedAt() {
        return observedAt;
    }

    public void setObservedAt(OffsetDateTime observedAt) {
        this.observedAt = observedAt;
    }

    public Boolean getAuthoritiesNotified() {
        return authoritiesNotified;
    }

    public void setAuthoritiesNotified(Boolean authoritiesNotified) {
        this.authoritiesNotified = authoritiesNotified;
    }

    public String getAuthoritiesNotifiedDetail() {
        return authoritiesNotifiedDetail;
    }

    public void setAuthoritiesNotifiedDetail(String authoritiesNotifiedDetail) {
        this.authoritiesNotifiedDetail = authoritiesNotifiedDetail;
    }

    public Boolean getIsSos() {
        return isSos;
    }

    public void setIsSos(Boolean isSos) {
        this.isSos = isSos;
    }

    public String getAssignedResponseUnit() {
        return assignedResponseUnit;
    }

    public void setAssignedResponseUnit(String assignedResponseUnit) {
        this.assignedResponseUnit = assignedResponseUnit;
    }

    public String getAssignedOfficerName() {
        return assignedOfficerName;
    }

    public void setAssignedOfficerName(String assignedOfficerName) {
        this.assignedOfficerName = assignedOfficerName;
    }

    public String getDispatchUpdate() {
        return dispatchUpdate;
    }

    public void setDispatchUpdate(String dispatchUpdate) {
        this.dispatchUpdate = dispatchUpdate;
    }

    public Boolean getWeatherLinked() {
        return weatherLinked;
    }

    public void setWeatherLinked(Boolean weatherLinked) {
        this.weatherLinked = weatherLinked;
    }

    public String getWeatherLocation() {
        return weatherLocation;
    }

    public void setWeatherLocation(String weatherLocation) {
        this.weatherLocation = weatherLocation;
    }

    public String getWeatherCondition() {
        return weatherCondition;
    }

    public void setWeatherCondition(String weatherCondition) {
        this.weatherCondition = weatherCondition;
    }

    public Double getWeatherTempC() {
        return weatherTempC;
    }

    public void setWeatherTempC(Double weatherTempC) {
        this.weatherTempC = weatherTempC;
    }

    public Double getWeatherWindKph() {
        return weatherWindKph;
    }

    public void setWeatherWindKph(Double weatherWindKph) {
        this.weatherWindKph = weatherWindKph;
    }

    public Double getWeatherRainfallMm() {
        return weatherRainfallMm;
    }

    public void setWeatherRainfallMm(Double weatherRainfallMm) {
        this.weatherRainfallMm = weatherRainfallMm;
    }

    public OffsetDateTime getWeatherObservedAt() {
        return weatherObservedAt;
    }

    public void setWeatherObservedAt(OffsetDateTime weatherObservedAt) {
        this.weatherObservedAt = weatherObservedAt;
    }

    public String getWeatherSummary() {
        return weatherSummary;
    }

    public void setWeatherSummary(String weatherSummary) {
        this.weatherSummary = weatherSummary;
    }

    public String getAdminNotes() {
        return adminNotes;
    }

    public void setAdminNotes(String adminNotes) {
        this.adminNotes = adminNotes;
    }

    public OffsetDateTime getReportedAt() {
        return reportedAt;
    }

    public void setReportedAt(OffsetDateTime reportedAt) {
        this.reportedAt = reportedAt;
    }

    public OffsetDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(OffsetDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public List<String> getHazardTags() {
        return hazardTags;
    }

    public void setHazardTags(List<String> hazardTags) {
        this.hazardTags = hazardTags != null ? hazardTags : new ArrayList<>();
    }

    public List<EvidenceAttachment> getEvidenceFiles() {
        return evidenceFiles;
    }

    public void setEvidenceFiles(List<EvidenceAttachment> evidenceFiles) {
        this.evidenceFiles = evidenceFiles != null ? evidenceFiles : new ArrayList<>();
    }

    public List<TimelineEntry> getTimeline() {
        return timeline;
    }

    public void setTimeline(List<TimelineEntry> timeline) {
        this.timeline = timeline != null ? timeline : new ArrayList<>();
    }

    @Embeddable
    public static class EvidenceAttachment {

        @Column(name = "attachment_id", nullable = false)
        private String attachmentId;

        @Column(name = "file_name", nullable = false)
        private String fileName;

        @Column(name = "content_type", nullable = false)
        private String contentType;

        @Column(name = "file_size_bytes", nullable = false)
        private Long fileSizeBytes;

        @Column(name = "storage_path", nullable = false, columnDefinition = "TEXT")
        private String storagePath;

        @Column(name = "uploaded_at", nullable = false)
        private OffsetDateTime uploadedAt;

        public EvidenceAttachment() {
        }

        public EvidenceAttachment(String attachmentId, String fileName, String contentType,
                                  Long fileSizeBytes, String storagePath, OffsetDateTime uploadedAt) {
            this.attachmentId = attachmentId;
            this.fileName = fileName;
            this.contentType = contentType;
            this.fileSizeBytes = fileSizeBytes;
            this.storagePath = storagePath;
            this.uploadedAt = uploadedAt != null ? uploadedAt : OffsetDateTime.now();
        }

        public String getAttachmentId() {
            return attachmentId;
        }

        public void setAttachmentId(String attachmentId) {
            this.attachmentId = attachmentId;
        }

        public String getFileName() {
            return fileName;
        }

        public void setFileName(String fileName) {
            this.fileName = fileName;
        }

        public String getContentType() {
            return contentType;
        }

        public void setContentType(String contentType) {
            this.contentType = contentType;
        }

        public Long getFileSizeBytes() {
            return fileSizeBytes;
        }

        public void setFileSizeBytes(Long fileSizeBytes) {
            this.fileSizeBytes = fileSizeBytes;
        }

        public String getStoragePath() {
            return storagePath;
        }

        public void setStoragePath(String storagePath) {
            this.storagePath = storagePath;
        }

        public OffsetDateTime getUploadedAt() {
            return uploadedAt;
        }

        public void setUploadedAt(OffsetDateTime uploadedAt) {
            this.uploadedAt = uploadedAt;
        }
    }

    @Embeddable
    public static class TimelineEntry {

        @Column(name = "status", nullable = false)
        private String status;

        @Column(name = "event_type", nullable = false)
        private String eventType;

        @Column(name = "note", columnDefinition = "TEXT")
        private String note;

        @Column(name = "actor")
        private String actor;

        @Column(name = "created_at", nullable = false)
        private OffsetDateTime createdAt;

        public TimelineEntry() {
        }

        public TimelineEntry(String status, String eventType, String note, String actor, OffsetDateTime createdAt) {
            this.status = status;
            this.eventType = eventType;
            this.note = note;
            this.actor = actor;
            this.createdAt = createdAt != null ? createdAt : OffsetDateTime.now();
        }

        public String getStatus() {
            return status;
        }

        public void setStatus(String status) {
            this.status = status;
        }

        public String getEventType() {
            return eventType;
        }

        public void setEventType(String eventType) {
            this.eventType = eventType;
        }

        public String getNote() {
            return note;
        }

        public void setNote(String note) {
            this.note = note;
        }

        public String getActor() {
            return actor;
        }

        public void setActor(String actor) {
            this.actor = actor;
        }

        public OffsetDateTime getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(OffsetDateTime createdAt) {
            this.createdAt = createdAt;
        }
    }
}
