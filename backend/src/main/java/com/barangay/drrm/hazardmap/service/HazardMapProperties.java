package com.barangay.drrm.hazardmap.service;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Optional settings. Every value has a default, so nothing has to be added to
 * application.properties for the module to work. To override, e.g.:
 * <pre>
 * drrm.hazardmap.verified-incident-statuses=VERIFIED,RESOLVED
 * drrm.hazardmap.recurrence-threshold=2
 * drrm.hazardmap.seed-sample-data=false
 * drrm.hazardmap.map-title=Barangay Hazard Map
 * </pre>
 */
@Component
@ConfigurationProperties(prefix = "drrm.hazardmap")
public class HazardMapProperties {

    /** The barangay works in Philippine time, so "today" must not depend on the server's zone. */
    public static final ZoneId MANILA = ZoneId.of("Asia/Manila");

    private static final DateTimeFormatter STAMP = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm", Locale.ROOT);

    public static LocalDate today() {
        return LocalDate.now(MANILA);
    }

    /** e.g. "2026-12-06 21:30 PHT" */
    public static String stamp() {
        return STAMP.format(ZonedDateTime.now(MANILA)) + " PHT";
    }

    /** Incident.status values treated as "verified" for the historical records. */
    private List<String> verifiedIncidentStatuses = new ArrayList<>(List.of("VERIFIED", "RESOLVED"));

    /** A zone hit by at least this many recorded calamities is flagged as recurring. */
    private int recurrenceThreshold = 2;

    /** When true and the zone table is empty, inserts clearly-labelled SAMPLE data on startup. */
    private boolean seedSampleData = false;

    /** Title printed on exported maps. */
    private String mapTitle = "Barangay Hazard Map";

    public List<String> getVerifiedIncidentStatuses() {
        return verifiedIncidentStatuses;
    }

    public void setVerifiedIncidentStatuses(List<String> verifiedIncidentStatuses) {
        this.verifiedIncidentStatuses = verifiedIncidentStatuses;
    }

    public int getRecurrenceThreshold() {
        return recurrenceThreshold;
    }

    public void setRecurrenceThreshold(int recurrenceThreshold) {
        this.recurrenceThreshold = recurrenceThreshold;
    }

    public boolean isSeedSampleData() {
        return seedSampleData;
    }

    public void setSeedSampleData(boolean seedSampleData) {
        this.seedSampleData = seedSampleData;
    }

    public String getMapTitle() {
        return mapTitle;
    }

    public void setMapTitle(String mapTitle) {
        this.mapTitle = mapTitle;
    }
}
