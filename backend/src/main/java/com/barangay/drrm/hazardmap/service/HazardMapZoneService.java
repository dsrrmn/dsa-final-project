package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneLookupResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneRequest;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneResponse;
import com.barangay.drrm.hazardmap.model.HazardMapDtos.ZoneSummary;
import com.barangay.drrm.hazardmap.model.HazardMapZone;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.repository.DisasterRecordRepository;
import com.barangay.drrm.hazardmap.repository.HazardMapZoneRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

/** Core logic for Subfeature 1 (Safe and Danger zones). Talks to the database through the repositories; HazardMapZoneController calls it. */
@Service
public class HazardMapZoneService {

    private static final int MAX_NAME_LENGTH = 150;
    private static final int MAX_DESCRIPTION_LENGTH = 2000;
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final HazardMapZoneRepository hazardMapZoneRepository;
    private final DisasterRecordRepository disasterRecordRepository;

    public HazardMapZoneService(HazardMapZoneRepository hazardMapZoneRepository,
                                DisasterRecordRepository disasterRecordRepository) {
        this.hazardMapZoneRepository = hazardMapZoneRepository;
        this.disasterRecordRepository = disasterRecordRepository;
    }

    // ------------------------------------------------------------------ reads

    @Transactional(readOnly = true)
    public List<HazardMapZone> findZones(ZoneType type, HazardType hazardType, boolean activeOnly) {
        return hazardMapZoneRepository.findAllByOrderByNameAscIdAsc().stream()
                .filter(z -> !activeOnly || z.isActive())
                .filter(z -> type == null || z.getZoneType() == type)
                .filter(z -> hazardType == null || z.getHazardType() == hazardType)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ZoneResponse> list(ZoneType type, HazardType hazardType, boolean activeOnly) {
        return findZones(type, hazardType, activeOnly).stream()
                .map(HazardMapZoneService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ZoneResponse get(Long id) {
        return toResponse(require(id));
    }

    /**
     * A GeoJSON FeatureCollection, one Feature per zone. Feature properties carry what the
     * frontend needs to style the overlay (color, fillOpacity) and to toggle by zoneType.
     */
    @Transactional(readOnly = true)
    public ObjectNode featureCollection(ZoneType type, HazardType hazardType, boolean activeOnly) {
        return toFeatureCollection(findZones(type, hazardType, activeOnly));
    }

    /** Same FeatureCollection shape for any list of zones (also used for "affected areas" of a calamity). */
    static ObjectNode toFeatureCollection(Iterable<HazardMapZone> zoneList) {
        ObjectNode collection = MAPPER.createObjectNode();
        collection.put("type", "FeatureCollection");
        ArrayNode features = collection.putArray("features");
        for (HazardMapZone z : zoneList) {
            ObjectNode feature = features.addObject();
            feature.put("type", "Feature");
            feature.put("id", z.getId());
            feature.set("geometry", GeoJsonSupport.readStored(z.getGeometryGeoJson()));
            ObjectNode props = feature.putObject("properties");
            props.put("id", z.getId());
            props.put("name", z.getName());
            props.put("zoneType", z.getZoneType().name());
            props.put("hazardType", z.getHazardType() == null ? null : z.getHazardType().name());
            props.put("riskLevel", z.getRiskLevel() == null ? null : z.getRiskLevel().name());
            props.put("description", z.getDescription());
            props.put("active", z.isActive());
            props.put("color", z.getZoneType().getColor());
            props.put("fillOpacity", z.getZoneType().fillOpacity(z.getRiskLevel()));
        }
        return collection;
    }

    /** Which active zones contain this point (e.g. "is my house in a danger zone?"). */
    @Transactional(readOnly = true)
    public ZoneLookupResponse lookup(double latitude, double longitude) {
        if (!Double.isFinite(latitude) || latitude < -90 || latitude > 90) {
            throw HazardMapException.badRequest("lat must be between -90 and 90");
        }
        if (!Double.isFinite(longitude) || longitude < -180 || longitude > 180) {
            throw HazardMapException.badRequest("lng must be between -180 and 180");
        }
        List<ZoneSummary> matches = new ArrayList<>();
        boolean danger = false;
        boolean safe = false;
        for (HazardMapZone z : findZones(null, null, true)) {
            boolean inside = GeoJsonSupport.parseStored(z.getGeometryGeoJson()).stream()
                    .anyMatch(p -> p.contains(longitude, latitude));
            if (inside) {
                matches.add(new ZoneSummary(z.getId(), z.getName(), z.getZoneType(),
                        z.getHazardType(), z.getRiskLevel()));
                if (z.getZoneType() == ZoneType.DANGER) {
                    danger = true;
                } else {
                    safe = true;
                }
            }
        }
        return new ZoneLookupResponse(latitude, longitude, danger, safe, matches);
    }

    // ------------------------------------------------------------------ writes

    @Transactional
    public ZoneResponse create(ZoneRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        HazardMapZone zone = new HazardMapZone();
        apply(zone, request, true);
        return toResponse(hazardMapZoneRepository.save(zone));
    }

    /** Full update of the descriptive fields; the boundary is kept when {@code geometry} is omitted. */
    @Transactional
    public ZoneResponse update(Long id, ZoneRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        HazardMapZone zone = require(id);
        apply(zone, request, false);
        return toResponse(hazardMapZoneRepository.save(zone));
    }

    @Transactional
    public void delete(Long id) {
        HazardMapZone zone = require(id);
        if (disasterRecordRepository.existsByZone_Id(id)) {
            throw HazardMapException.conflict(
                    "Zone " + id + " is referenced by historical disaster records and cannot be deleted. "
                            + "Set \"active\": false instead to hide it from the map.");
        }
        hazardMapZoneRepository.delete(zone);
    }

    // ------------------------------------------------------------------ helpers

    HazardMapZone require(Long id) {
        return hazardMapZoneRepository.findById(id)
                .orElseThrow(() -> HazardMapException.notFound("Zone " + id + " not found"));
    }

    private void apply(HazardMapZone zone, ZoneRequest r, boolean creating) {
        String name = r.name() == null ? "" : r.name().trim();
        if (name.isEmpty()) {
            throw HazardMapException.badRequest("name is required");
        }
        if (name.length() > MAX_NAME_LENGTH) {
            throw HazardMapException.badRequest("name must be at most " + MAX_NAME_LENGTH + " characters");
        }
        if (r.zoneType() == null) {
            throw HazardMapException.badRequest("zoneType is required (SAFE or DANGER)");
        }

        HazardType hazardType = null;
        RiskLevel riskLevel = null;
        if (r.zoneType() == ZoneType.DANGER) {
            if (r.hazardType() == null) {
                throw HazardMapException.badRequest("hazardType is required for DANGER zones (e.g. FLOOD, LANDSLIDE)");
            }
            if (r.riskLevel() == null) {
                throw HazardMapException.badRequest("riskLevel is required for DANGER zones (LOW, MODERATE, HIGH, VERY_HIGH)");
            }
            hazardType = r.hazardType();
            riskLevel = r.riskLevel();
        }

        String description = r.description() == null ? null : r.description().trim();
        if (description != null && description.isEmpty()) {
            description = null;
        }
        if (description != null && description.length() > MAX_DESCRIPTION_LENGTH) {
            throw HazardMapException.badRequest("description must be at most " + MAX_DESCRIPTION_LENGTH + " characters");
        }

        JsonNode geometry = r.geometry();
        boolean hasGeometry = geometry != null && !geometry.isNull();
        if (!hasGeometry && creating) {
            throw HazardMapException.badRequest("geometry is required (GeoJSON Polygon or MultiPolygon)");
        }
        if (hasGeometry) {
            zone.setGeometryGeoJson(normalizeGeometry(geometry));
        }

        zone.setName(name);
        zone.setZoneType(r.zoneType());
        zone.setHazardType(hazardType);
        zone.setRiskLevel(riskLevel);
        zone.setDescription(description);
        if (r.active() != null) {
            zone.setActive(r.active());
        } else if (creating) {
            zone.setActive(true);
        }
    }

    static String normalizeGeometry(JsonNode geometry) {
        try {
            return GeoJsonSupport.normalizeToString(geometry);
        } catch (IllegalArgumentException e) {
            throw HazardMapException.badRequest("Invalid geometry: " + e.getMessage());
        }
    }

    private static ZoneResponse toResponse(HazardMapZone z) {
        return new ZoneResponse(
                z.getId(),
                z.getName(),
                z.getZoneType(),
                z.getHazardType(),
                z.getRiskLevel(),
                z.getDescription(),
                z.isActive(),
                GeoJsonSupport.readStored(z.getGeometryGeoJson()),
                z.getCreatedAt(),
                z.getUpdatedAt());
    }
}
