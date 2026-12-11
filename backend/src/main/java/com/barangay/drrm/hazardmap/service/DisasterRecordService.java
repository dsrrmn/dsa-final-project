package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.HazardMapDtos.CalamitySummary;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.DisasterRecordRequest;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.DisasterRecordResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.HistoricalIncidentResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.RecurringZoneSummary;
import com.barangay.drrm.hazardmap.model.DisasterRecord;
import com.barangay.drrm.hazardmap.model.HazardMapZone;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ImpactLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.repository.DisasterRecordRepository;
import com.barangay.drrm.hazardmap.repository.HazardMapIncidentRepository;
import com.barangay.drrm.hazardmap.repository.HazardMapZoneRepository;
import com.barangay.drrm.model.Incident;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.TreeSet;
import java.time.temporal.ChronoUnit;

/** Core logic for Subfeature 3 (historical disaster records). Talks to the database through the repositories; DisasterRecordController calls it. */
@Service
public class DisasterRecordService {

    private static final int MAX_NAME_LENGTH = 150;
    private static final int MAX_IMPACT_LENGTH = 5000;
    private static final int MAX_INCIDENTS = 1000;
    private static final int MAX_IMAGE_URL_LENGTH = 500;
    private static final int MIN_YEAR = 1900;
    private static final DateTimeFormatter DATE_LABEL =
            DateTimeFormatter.ofPattern("MMMM d, yyyy", Locale.ENGLISH);

    private final DisasterRecordRepository disasterRecordRepository;
    private final HazardMapZoneRepository hazardMapZoneRepository;
    private final HazardMapIncidentRepository hazardMapIncidentRepository;
    private final HazardMapProperties hazardMapProperties;

    public DisasterRecordService(DisasterRecordRepository disasterRecordRepository,
                                 HazardMapZoneRepository hazardMapZoneRepository,
                                 HazardMapIncidentRepository hazardMapIncidentRepository,
                                 HazardMapProperties hazardMapProperties) {
        this.disasterRecordRepository = disasterRecordRepository;
        this.hazardMapZoneRepository = hazardMapZoneRepository;
        this.hazardMapIncidentRepository = hazardMapIncidentRepository;
        this.hazardMapProperties = hazardMapProperties;
    }

    // ------------------------------------------------------------------ reads

    @Transactional(readOnly = true)
    public List<DisasterRecordResponse> list(LocalDate from, LocalDate to, Long zoneId, HazardType calamityType) {
        checkRange(from, to);
        return disasterRecordRepository.findAllByOrderByOccurredOnDescIdDesc().stream()
                .filter(r -> from == null || !r.getOccurredOn().isBefore(from))
                .filter(r -> to == null || !r.getOccurredOn().isAfter(to))
                .filter(r -> zoneId == null || (r.getZone() != null && zoneId.equals(r.getZone().getId())))
                .filter(r -> calamityType == null || r.getCalamityType() == calamityType)
                .map(DisasterRecordService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public DisasterRecordResponse get(Long id) {
        return toResponse(require(id));
    }

    /**
     * The Historical Records list: one row per calamity (records sharing the same name and date are
     * merged), newest first.
     *
     * @param year only calamities from this year ("All years" dropdown); null = all
     * @param q    case-insensitive text matched against the calamity name ("Search by typhoon name"); null/blank = all
     */
    @Transactional(readOnly = true)
    public List<CalamitySummary> calamities(Integer year, String q) {
        if (year != null && (year < MIN_YEAR || year > HazardMapProperties.today().getYear())) {
            throw HazardMapException.badRequest("year must be between " + MIN_YEAR + " and " + HazardMapProperties.today().getYear());
        }
        String needle = q == null ? "" : q.trim().toLowerCase(Locale.ROOT);

        Map<String, List<DisasterRecord>> groups = new LinkedHashMap<>();
        for (DisasterRecord r : disasterRecordRepository.findAllByOrderByOccurredOnDescIdDesc()) {
            groups.computeIfAbsent(calamityKey(r), k -> new ArrayList<>()).add(r);
        }

        List<CalamitySummary> result = new ArrayList<>();
        for (List<DisasterRecord> group : groups.values()) {
            DisasterRecord head = group.get(0);
            if (year != null && head.getOccurredOn().getYear() != year) {
                continue;
            }
            if (!needle.isEmpty() && !head.getCalamityName().toLowerCase(Locale.ROOT).contains(needle)) {
                continue;
            }
            result.add(toCalamity(group));
        }
        result.sort((left, right) -> {
            int dateOrder = right.date().compareTo(left.date());
            return dateOrder != 0
                ? dateOrder
                : String.CASE_INSENSITIVE_ORDER.compare(left.name(), right.name());
        });
        return result;
    }

    /** Years that have at least one record, newest first (options for the "All years" dropdown). */
    @Transactional(readOnly = true)
    public List<Integer> years() {
        return disasterRecordRepository.findAllByOrderByOccurredOnDescIdDesc().stream()
                .map(r -> r.getOccurredOn().getYear())
                .distinct()
                .sorted(Comparator.reverseOrder())
                .toList();
    }

    /**
     * "View affected areas": the mapped zones hit by a calamity, as a GeoJSON FeatureCollection.
     *
     * @param id any record id of the calamity (the {@code id} from {@link #calamities} works)
     */
    @Transactional(readOnly = true)
    public ObjectNode calamityAreas(Long id) {
        DisasterRecord start = require(id);
        String key = calamityKey(start);
        Map<Long, HazardMapZone> affected = new LinkedHashMap<>();
        for (DisasterRecord r : disasterRecordRepository.findAllByOrderByOccurredOnDescIdDesc()) {
            if (r.getZone() != null && calamityKey(r).equals(key)) {
                affected.putIfAbsent(r.getZone().getId(), r.getZone());
            }
        }
        return HazardMapZoneService.toFeatureCollection(affected.values());
    }

    /**
     * Groups the records by area so officials can see which areas keep getting hit.
     * Areas linked to a mapped zone are grouped by zone; unmapped areas by (case-insensitive) name.
     * An area is flagged {@code recurring} when it has at least {@code minOccurrences} records.
     */
    @Transactional(readOnly = true)
    public List<RecurringZoneSummary> summary(Integer minOccurrences) {
        int threshold = minOccurrences == null ? hazardMapProperties.getRecurrenceThreshold() : minOccurrences;
        if (threshold < 1) {
            throw HazardMapException.badRequest("minOccurrences must be at least 1");
        }

        Map<String, List<DisasterRecord>> groups = new LinkedHashMap<>();
        for (DisasterRecord r : disasterRecordRepository.findAllByOrderByOccurredOnDescIdDesc()) {
            String key = r.getZone() != null
                    ? "zone:" + r.getZone().getId()
                    : "name:" + r.getAffectedAreaName().trim().toLowerCase(Locale.ROOT);
            groups.computeIfAbsent(key, k -> new ArrayList<>()).add(r);
        }

        List<RecurringZoneSummary> result = new ArrayList<>();
        for (List<DisasterRecord> group : groups.values()) {
            DisasterRecord first = group.get(0);
            Long zoneId = first.getZone() == null ? null : first.getZone().getId();
            String areaName = first.getZone() == null ? first.getAffectedAreaName() : first.getZone().getName();

            LocalDate firstDate = null;
            LocalDate lastDate = null;
            long families = 0;
            TreeSet<String> calamityNames = new TreeSet<>();
            TreeSet<HazardType> types = new TreeSet<>();
            for (DisasterRecord r : group) {
                if (firstDate == null || r.getOccurredOn().isBefore(firstDate)) {
                    firstDate = r.getOccurredOn();
                }
                if (lastDate == null || r.getOccurredOn().isAfter(lastDate)) {
                    lastDate = r.getOccurredOn();
                }
                if (r.getFamiliesAffected() != null) {
                    families += r.getFamiliesAffected();
                }
                calamityNames.add(r.getCalamityName().trim().toLowerCase(Locale.ROOT));
                types.add(r.getCalamityType());
            }
            result.add(new RecurringZoneSummary(zoneId, areaName, group.size(), calamityNames.size(),
                    firstDate, lastDate, List.copyOf(types), families, group.size() >= threshold));
        }

        result.sort((left, right) -> {
            int comparison = Integer.compare(right.occurrences(), left.occurrences());
            if (comparison != 0) {
                return comparison;
            }
            comparison = right.lastOccurredOn().compareTo(left.lastOccurredOn());
            if (comparison != 0) {
                return comparison;
            }
            return String.CASE_INSENSITIVE_ORDER.compare(left.areaName(), right.areaName());
        });
        return result;
    }

    /**
     * Verified incidents from the Incident Reports subsystem (status in
     * {@code drrm.hazardmap.verified-incident-statuses}), each tagged with the mapped zone it
     * falls in. At most the {@value #MAX_INCIDENTS} most recent are returned.
     */
    @Transactional(readOnly = true)
    public List<HistoricalIncidentResponse> verifiedIncidents(LocalDate from, LocalDate to) {
        checkRange(from, to);
        List<String> statuses = hazardMapProperties.getVerifiedIncidentStatuses();
        if (statuses == null || statuses.isEmpty()) {
            return List.of();
        }
        OffsetDateTime start = from == null
                ? OffsetDateTime.of(1970, 1, 1, 0, 0, 0, 0, ZoneOffset.UTC)
                : from.atStartOfDay(HazardMapProperties.MANILA).toOffsetDateTime();
        OffsetDateTime end = to == null
                ? OffsetDateTime.now().plusDays(1)
                : to.plusDays(1).atStartOfDay(HazardMapProperties.MANILA).toOffsetDateTime();

        List<Incident> found = hazardMapIncidentRepository.findByStatusInAndReportedAtBetweenOrderByReportedAtDesc(
                statuses, start, end, PageRequest.of(0, MAX_INCIDENTS));

        List<ParsedZone> parsed = new ArrayList<>();
        for (HazardMapZone z : hazardMapZoneRepository.findAllByOrderByNameAscIdAsc()) {
            if (z.isActive()) {
                parsed.add(new ParsedZone(z, GeoJsonSupport.parseStored(z.getGeometryGeoJson())));
            }
        }

        List<HistoricalIncidentResponse> result = new ArrayList<>(found.size());
        for (Incident i : found) {
            HazardMapZone match = zoneFor(parsed, i.getLongitude(), i.getLatitude());
            result.add(new HistoricalIncidentResponse(
                    i.getId(), i.getCategory(), i.getSeverityScore(), i.getDescription(), i.getStatus(),
                    i.getLatitude(), i.getLongitude(), i.getReportedAt(),
                    match == null ? null : match.getId(),
                    match == null ? null : match.getName()));
        }
        return result;
    }

    // ------------------------------------------------------------------ writes

    @Transactional
    public DisasterRecordResponse create(DisasterRecordRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        DisasterRecord record = new DisasterRecord();
        apply(record, request);
        return toResponse(disasterRecordRepository.save(record));
    }

    @Transactional
    public DisasterRecordResponse update(Long id, DisasterRecordRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        DisasterRecord record = require(id);
        apply(record, request);
        return toResponse(disasterRecordRepository.save(record));
    }

    @Transactional
    public void delete(Long id) {
        disasterRecordRepository.delete(require(id));
    }

    // ------------------------------------------------------------------ helpers

    private DisasterRecord require(Long id) {
        return disasterRecordRepository.findById(id)
                .orElseThrow(() -> HazardMapException.notFound("Disaster record " + id + " not found"));
    }

    private void apply(DisasterRecord record, DisasterRecordRequest r) {
        String calamityName = r.calamityName() == null ? "" : r.calamityName().trim();
        if (calamityName.isEmpty()) {
            throw HazardMapException.badRequest("calamityName is required");
        }
        if (calamityName.length() > MAX_NAME_LENGTH) {
            throw HazardMapException.badRequest("calamityName must be at most " + MAX_NAME_LENGTH + " characters");
        }
        if (r.calamityType() == null) {
            throw HazardMapException.badRequest("calamityType is required (e.g. FLOOD, TYPHOON, LANDSLIDE)");
        }
        if (r.occurredOn() == null) {
            throw HazardMapException.badRequest("occurredOn is required (yyyy-MM-dd)");
        }
        if (r.occurredOn().isAfter(HazardMapProperties.today())) {
            throw HazardMapException.badRequest("occurredOn cannot be in the future");
        }
        String impact = r.impactDescription() == null ? "" : r.impactDescription().trim();
        if (impact.isEmpty()) {
            throw HazardMapException.badRequest("impactDescription is required");
        }
        if (impact.length() > MAX_IMPACT_LENGTH) {
            throw HazardMapException.badRequest("impactDescription must be at most " + MAX_IMPACT_LENGTH + " characters");
        }
        if (r.impactLevel() == null) {
            throw HazardMapException.badRequest("impactLevel is required (LOW, MODERATE or HIGH)");
        }
        String imageUrl = validImageUrl(r.imageUrl());
        if (r.familiesAffected() != null && r.familiesAffected() < 0) {
            throw HazardMapException.badRequest("familiesAffected cannot be negative");
        }
        if (r.individualsAffected() != null && r.individualsAffected() < 0) {
            throw HazardMapException.badRequest("individualsAffected cannot be negative");
        }

        if (r.endedOn() != null) {
            if (r.endedOn().isBefore(r.occurredOn())) {
                throw HazardMapException.badRequest("endedOn cannot be before occurredOn");
            }
            if (r.endedOn().isAfter(HazardMapProperties.today())) {
                throw HazardMapException.badRequest("endedOn cannot be in the future");
            }
        }
        requireNotNegative("casualtiesDead", r.casualtiesDead());
        requireNotNegative("casualtiesInjured", r.casualtiesInjured());
        requireNotNegative("casualtiesMissing", r.casualtiesMissing());
        requireNotNegative("displacedFamilies", r.displacedFamilies());
        requireNotNegative("displacedIndividuals", r.displacedIndividuals());

        HazardMapZone zone = null;
        if (r.zoneId() != null) {
            zone = hazardMapZoneRepository.findById(r.zoneId())
                    .orElseThrow(() -> HazardMapException.badRequest("zoneId " + r.zoneId() + " does not exist"));
        }
        String area = r.affectedAreaName() == null ? "" : r.affectedAreaName().trim();
        if (area.isEmpty() && zone != null) {
            area = zone.getName();
        }
        if (area.isEmpty()) {
            throw HazardMapException.badRequest("provide zoneId or affectedAreaName");
        }
        if (area.length() > MAX_NAME_LENGTH) {
            throw HazardMapException.badRequest("affectedAreaName must be at most " + MAX_NAME_LENGTH + " characters");
        }

        record.setCalamityName(calamityName);
        record.setCalamityType(r.calamityType());
        record.setOccurredOn(r.occurredOn());
        record.setZone(zone);
        record.setAffectedAreaName(area);
        record.setImpactDescription(impact);
        record.setFamiliesAffected(r.familiesAffected());
        record.setIndividualsAffected(r.individualsAffected());
        record.setIncidentId(r.incidentId());
        record.setImpactLevel(r.impactLevel());
        record.setImageUrl(imageUrl);
        record.setEndedOn(r.endedOn());
        record.setCasualtiesDead(r.casualtiesDead());
        record.setCasualtiesInjured(r.casualtiesInjured());
        record.setCasualtiesMissing(r.casualtiesMissing());
        record.setDisplacedFamilies(r.displacedFamilies());
        record.setDisplacedIndividuals(r.displacedIndividuals());
    }

    private static void requireNotNegative(String field, Integer value) {
        if (value != null && value < 0) {
            throw HazardMapException.badRequest(field + " cannot be negative");
        }
    }

    /** Days from start to end inclusive; a record with no end date is a one-day event. */
    private static int durationOf(LocalDate start, LocalDate end) {
        LocalDate last = end == null ? start : end;
        return (int) ChronoUnit.DAYS.between(start, last) + 1;
    }

    /** Null/blank means "no image". Otherwise it must be an http(s) URL or a path starting with "/". */
    private static String validImageUrl(String raw) {
        if (raw == null || raw.isBlank()) {
            return null;
        }
        String url = raw.trim();
        if (url.length() > MAX_IMAGE_URL_LENGTH) {
            throw HazardMapException.badRequest("imageUrl must be at most " + MAX_IMAGE_URL_LENGTH + " characters");
        }
        String lower = url.toLowerCase(Locale.ROOT);
        boolean ok = lower.startsWith("https://") || lower.startsWith("http://")
                || (url.startsWith("/") && !url.startsWith("//"));
        if (!ok || url.chars().anyMatch(Character::isWhitespace)) {
            throw HazardMapException.badRequest("imageUrl must be an http(s) URL or a path starting with '/' (no spaces)");
        }
        return url;
    }

    /** Records of the same calamity share the (case/space-insensitive) name and the date. */
    private static String calamityKey(DisasterRecord r) {
        return r.getCalamityName().trim().toLowerCase(Locale.ROOT) + "|" + r.getOccurredOn();
    }

    private static CalamitySummary toCalamity(List<DisasterRecord> group) {
        DisasterRecord head = group.get(0);

        List<String> areas = new ArrayList<>();
        List<Long> zoneIds = new ArrayList<>();
        List<Long> recordIds = new ArrayList<>();
        LinkedHashSet<String> hazards = new LinkedHashSet<>();
        List<String> descriptions = new ArrayList<>();
        long families = 0;
        long individuals = 0;
        LocalDate endDate = head.getOccurredOn();
        long dead = 0;
        long injured = 0;
        long missing = 0;
        long displacedFamilies = 0;
        long displacedIndividuals = 0;
        String image = null;
        ImpactLevel impact = null;
        ImpactLevel fromZones = null;
        long lowestId = Long.MAX_VALUE;

        for (DisasterRecord r : group) {
            String area = r.getZone() != null ? r.getZone().getName() : r.getAffectedAreaName();
            if (!areas.contains(area)) {
                areas.add(area);
            }
            if (r.getZone() != null) {
                if (!zoneIds.contains(r.getZone().getId())) {
                    zoneIds.add(r.getZone().getId());
                }
                if (r.getZone().getZoneType() == ZoneType.DANGER
                        && r.getZone().getHazardType() != null) {
                    hazards.add(pretty(r.getZone().getHazardType()));
                }
                ImpactLevel z = impactFromRisk(r.getZone().getRiskLevel());
                if (z != null && (fromZones == null || z.ordinal() > fromZones.ordinal())) {
                    fromZones = z;
                }
            }
            recordIds.add(r.getId());
            lowestId = Math.min(lowestId, r.getId());
            descriptions.add(group.size() == 1 ? r.getImpactDescription().trim() : area + ": " + r.getImpactDescription().trim());
            if (r.getFamiliesAffected() != null) {
                families += r.getFamiliesAffected();
            }
            if (r.getIndividualsAffected() != null) {
                individuals += r.getIndividualsAffected();
            }
            LocalDate recordEnd = r.getEndedOn() != null ? r.getEndedOn() : r.getOccurredOn();
            if (recordEnd.isAfter(endDate)) {
                endDate = recordEnd;
            }
            if (r.getCasualtiesDead() != null) {
                dead += r.getCasualtiesDead();
            }
            if (r.getCasualtiesInjured() != null) {
                injured += r.getCasualtiesInjured();
            }
            if (r.getCasualtiesMissing() != null) {
                missing += r.getCasualtiesMissing();
            }
            if (r.getDisplacedFamilies() != null) {
                displacedFamilies += r.getDisplacedFamilies();
            }
            if (r.getDisplacedIndividuals() != null) {
                displacedIndividuals += r.getDisplacedIndividuals();
            }
            if (image == null && r.getImageUrl() != null) {
                image = r.getImageUrl();
            }
            if (r.getImpactLevel() != null && (impact == null || r.getImpactLevel().ordinal() > impact.ordinal())) {
                impact = r.getImpactLevel();
            }
        }
        if (hazards.isEmpty()) {
            hazards.add(pretty(head.getCalamityType()));
        }
        if (impact == null) {
            // only rows saved before impactLevel existed; fall back to the linked zones' risk, else Moderate
            impact = fromZones != null ? fromZones : ImpactLevel.MODERATE;
        }
        return new CalamitySummary(
                String.valueOf(lowestId),
                head.getCalamityName().trim(),
                head.getCalamityType(),
                head.getOccurredOn(),
                DATE_LABEL.format(head.getOccurredOn()),
                head.getOccurredOn().getYear(),
                String.join(", ", areas),
                List.copyOf(areas),
                impact.toFrontendValue(),
                String.join(", ", hazards),
                String.join(" | ", descriptions),
                image,
                families,
                individuals,
                List.copyOf(zoneIds),
                List.copyOf(recordIds),
                endDate,
                (int) ChronoUnit.DAYS.between(head.getOccurredOn(), endDate) + 1,
                dead,
                injured,
                missing,
                displacedFamilies,
                displacedIndividuals);
    }

    private static ImpactLevel impactFromRisk(RiskLevel risk) {
        if (risk == null) {
            return null;
        }
        return switch (risk) {
            case LOW -> ImpactLevel.LOW;
            case MODERATE -> ImpactLevel.MODERATE;
            case HIGH, VERY_HIGH -> ImpactLevel.HIGH;
        };
    }

    private static String pretty(HazardType type) {
        String lower = type.name().toLowerCase(Locale.ROOT).replace('_', ' ');
        return Character.toUpperCase(lower.charAt(0)) + lower.substring(1);
    }

    private static void checkRange(LocalDate from, LocalDate to) {
        if (from != null && to != null && from.isAfter(to)) {
            throw HazardMapException.badRequest("'from' must not be after 'to'");
        }
    }

    /** Prefers a danger zone over a safe zone when a point is in both. */
    private static HazardMapZone zoneFor(List<ParsedZone> parsed, double lng, double lat) {
        HazardMapZone safeMatch = null;
        for (ParsedZone pz : parsed) {
            if (pz.polygons().stream().anyMatch(p -> p.contains(lng, lat))) {
                if (pz.zone().getZoneType() == ZoneType.DANGER) {
                    return pz.zone();
                }
                if (safeMatch == null) {
                    safeMatch = pz.zone();
                }
            }
        }
        return safeMatch;
    }

    private record ParsedZone(HazardMapZone zone, List<GeoJsonSupport.Polygon> polygons) {
    }

    private static DisasterRecordResponse toResponse(DisasterRecord r) {
        return new DisasterRecordResponse (
                r.getId(),
                r.getCalamityName(),
                r.getCalamityType(),
                r.getOccurredOn(),
                r.getZone() == null ? null : r.getZone().getId(),
                r.getZone() == null ? null : r.getZone().getName(),
                r.getAffectedAreaName(),
                r.getImpactDescription(),
                r.getFamiliesAffected(),
                r.getIndividualsAffected(),
                r.getIncidentId(),
                r.getImpactLevel(),
                r.getImageUrl(),
                r.getCreatedAt(),
                r.getUpdatedAt(),
                r.getEndedOn(),
                durationOf(r.getOccurredOn(), r.getEndedOn()),
                r.getCasualtiesDead(),
                r.getCasualtiesInjured(),
                r.getCasualtiesMissing(),
                r.getDisplacedFamilies(),
                r.getDisplacedIndividuals());
    }
}
