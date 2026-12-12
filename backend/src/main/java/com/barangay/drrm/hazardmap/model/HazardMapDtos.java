package com.barangay.drrm.hazardmap.model;

import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ImpactLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.fasterxml.jackson.databind.JsonNode;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;

/** Request/response shapes of the Risk Hazard Mapping API. */
public final class HazardMapDtos {

    private HazardMapDtos() {
    }

    // ---------- zones ----------

    /**
     * Create/update body. {@code geometry} is a GeoJSON Polygon or MultiPolygon (or a Feature
     * wrapping one), coordinates as [longitude, latitude]. On update it may be omitted to keep
     * the current boundary.
     */
    public record ZoneRequest(
            String name,
            ZoneType zoneType,
            HazardType hazardType,
            RiskLevel riskLevel,
            String description,
            Boolean active,
            JsonNode geometry) {
    }

    public record ZoneResponse(
            Long id,
            String name,
            ZoneType zoneType,
            HazardType hazardType,
            RiskLevel riskLevel,
            String description,
            boolean active,
            JsonNode geometry,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt) {
    }

    public record ZoneSummary(
            Long id,
            String name,
            ZoneType zoneType,
            HazardType hazardType,
            RiskLevel riskLevel) {
    }

    public record ZoneLookupResponse(
            double latitude,
            double longitude,
            boolean insideDangerZone,
            boolean insideSafeZone,
            List<ZoneSummary> zones) {
    }

    // ---------- historical disaster records ----------

    /** New fields (appended at the end): endedOn, casualties*, displaced*. All optional. */
    public record DisasterRecordRequest(
            String calamityName,
            HazardType calamityType,
            LocalDate occurredOn,
            Long zoneId,
            String affectedAreaName,
            String impactDescription,
            Integer familiesAffected,
            Integer individualsAffected,
            Long incidentId,
            ImpactLevel impactLevel,
            String imageUrl,
            LocalDate endedOn,
            Integer casualtiesDead,
            Integer casualtiesInjured,
            Integer casualtiesMissing,
            Integer displacedFamilies,
            Integer displacedIndividuals) {
    }

    /** New fields (appended at the end): endedOn, durationDays, casualties*, displaced*. */
    public record DisasterRecordResponse(
            Long id,
            String calamityName,
            HazardType calamityType,
            LocalDate occurredOn,
            Long zoneId,
            String zoneName,
            String affectedAreaName,
            String impactDescription,
            Integer familiesAffected,
            Integer individualsAffected,
            Long incidentId,
            ImpactLevel impactLevel,
            String imageUrl,
            OffsetDateTime createdAt,
            OffsetDateTime updatedAt,
            LocalDate endedOn,
            Integer durationDays,
            Integer casualtiesDead,
            Integer casualtiesInjured,
            Integer casualtiesMissing,
            Integer displacedFamilies,
            Integer displacedIndividuals) {
    }

    /**
     * One calamity (e.g. one typhoon) for the Historical Records screen: all the per-zone records that
     * share the same calamity name and date, rolled into a single row. Field names mirror the frontend's
     * TyphoonRecord (id, name, date, affectedAreas, impact, hazards, image, description).
     *
     * @param id a record id from the group (the lowest); string like the frontend's ids
     * @param date ISO date, yyyy-MM-dd; {@code dateLabel} is the same date written out, e.g. "October 24, 2024"
     * @param affectedAreas the area names joined with ", " (what the list row and detail panel print)
     * @param impact "high", "moderate" or "low"
     * @param hazards distinct hazard types joined with ", " (e.g. "Flood, Landslide"); never blank
     * @param image the first image URL found in the group, or null
     * @param endDate last day of the calamity (latest endedOn in the group; equals date for one-day events)
     * @param durationDays days from date to endDate, inclusive (1 = one-day event)
     * @param casualtiesDead / casualtiesInjured / casualtiesMissing summed over the group
     * @param displacedFamilies / displacedIndividuals summed over the group
     */
    public record CalamitySummary(
            String id,
            String name,
            HazardType calamityType,
            LocalDate date,
            String dateLabel,
            int year,
            String affectedAreas,
            List<String> affectedAreaList,
            String impact,
            String hazards,
            String description,
            String image,
            long familiesAffected,
            long individualsAffected,
            List<Long> zoneIds,
            List<Long> recordIds,
            LocalDate endDate,
            int durationDays,
            long casualtiesDead,
            long casualtiesInjured,
            long casualtiesMissing,
            long displacedFamilies,
            long displacedIndividuals) {
    }

    /** One row of the "recurring high-risk areas" analysis. */
    public record RecurringZoneSummary(
            Long zoneId,
            String areaName,
            int occurrences,
            int distinctCalamities,
            LocalDate firstOccurredOn,
            LocalDate lastOccurredOn,
            List<HazardType> calamityTypes,
            long familiesAffected,
            boolean recurring) {
    }

    /**
     * A verified incident for the historical view. Reporter name/contact are intentionally
     * left out: this endpoint is meant to be readable by residents.
     */
    public record HistoricalIncidentResponse(
            Long id,
            String category,
            Integer severityScore,
            String description,
            String status,
            Double latitude,
            Double longitude,
            OffsetDateTime reportedAt,
            Long zoneId,
            String zoneName) {
    }
}