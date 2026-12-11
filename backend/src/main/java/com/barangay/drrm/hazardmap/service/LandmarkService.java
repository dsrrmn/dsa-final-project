package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.Landmark;
import com.barangay.drrm.hazardmap.model.LandmarkDtos.LandmarkRequest;
import com.barangay.drrm.hazardmap.model.LandmarkDtos.LandmarkResponse;
import com.barangay.drrm.hazardmap.model.LandmarkType;
import com.barangay.drrm.hazardmap.repository.HazardMapEvacuationCenterRepository;
import com.barangay.drrm.hazardmap.repository.LandmarkRepository;
import com.barangay.drrm.model.EvacuationCenter;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

/**
 * Pinpoint landmarks (barangay hall, health center, evacuation center) for the map.
 * Halls and health centers are stored in hazard_map_landmarks; evacuation centers are read from the
 * existing evacuation_centers table so there is one source of truth.
 */
@Service
public class LandmarkService {

    private static final int MAX_NAME_LENGTH = 150;
    private static final int MAX_ADDRESS_LENGTH = 255;
    private static final int MAX_CONTACT_LENGTH = 50;
    private static final int DEFAULT_NEAREST = 6;
    private static final int MAX_NEAREST = 20;
    private static final double EARTH_RADIUS_KM = 6371.0088;
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final LandmarkRepository landmarkRepository;
    private final HazardMapEvacuationCenterRepository evacuationCenterRepository;

    public LandmarkService(LandmarkRepository landmarkRepository,
                           HazardMapEvacuationCenterRepository evacuationCenterRepository) {
        this.landmarkRepository = landmarkRepository;
        this.evacuationCenterRepository = evacuationCenterRepository;
    }

    // ------------------------------------------------------------------ reads

    /** All pins, optionally of one type. Active-only hides deactivated halls/health centers. */
    @Transactional(readOnly = true)
    public List<LandmarkResponse> list(LandmarkType type, boolean activeOnly) {
        List<LandmarkResponse> result = new ArrayList<>();
        if (type != LandmarkType.EVACUATION_CENTER) {
            for (Landmark l : landmarkRepository.findAllByOrderByNameAscIdAsc()) {
                if (activeOnly && !l.isActive()) {
                    continue;
                }
                if (type != null && l.getLandmarkType() != type) {
                    continue;
                }
                result.add(toResponse(l));
            }
        }
        if (type == null || type == LandmarkType.EVACUATION_CENTER) {
            evacuationCenterRepository.findAll().stream()
                    .sorted((a, b) -> {
                        String aName = a.getName();
                        String bName = b.getName();
                        return String.CASE_INSENSITIVE_ORDER.compare(
                                aName == null ? "" : aName,
                                bName == null ? "" : bName);
                    })
                    .forEach(e -> result.add(toResponse(e)));
        }
        return result;
    }

    /** GeoJSON FeatureCollection of Points ([lng, lat]) for the map's landmark layer. */
    @Transactional(readOnly = true)
    public ObjectNode featureCollection(LandmarkType type) {
        ObjectNode collection = MAPPER.createObjectNode();
        collection.put("type", "FeatureCollection");
        ArrayNode features = collection.putArray("features");
        for (LandmarkResponse l : list(type, true)) {
            ObjectNode feature = features.addObject();
            feature.put("type", "Feature");
            feature.put("id", l.id());
            ObjectNode geometry = feature.putObject("geometry");
            geometry.put("type", "Point");
            ArrayNode coordinates = geometry.putArray("coordinates");
            coordinates.add(l.longitude());
            coordinates.add(l.latitude());
            ObjectNode props = feature.putObject("properties");
            props.put("id", l.id());
            props.put("source", l.source());
            props.put("name", l.name());
            props.put("landmarkType", l.landmarkType().name());
            props.put("address", l.address());
            props.put("contactNumber", l.contactNumber());
            if (l.capacity() != null) {
                props.put("capacity", l.capacity());
            }
            props.put("status", l.status());
            props.put("color", l.color());
        }
        return collection;
    }

    /**
     * Closest pins to a point, nearest first (the dashboard's "Nearest Evacuation" list).
     * Defaults to evacuation centers.
     */
    @Transactional(readOnly = true)
    public List<LandmarkResponse> nearest(double latitude, double longitude, LandmarkType type, Integer limit) {
        checkCoordinates(latitude, longitude);
        int max = limit == null ? DEFAULT_NEAREST : limit;
        if (max < 1 || max > MAX_NEAREST) {
            throw HazardMapException.badRequest("limit must be between 1 and " + MAX_NEAREST);
        }
        LandmarkType wanted = type == null ? LandmarkType.EVACUATION_CENTER : type;
        return list(wanted, true).stream()
                .map(l -> withDistance(l, haversineKm(latitude, longitude, l.latitude(), l.longitude())))
                .sorted(Comparator.comparingDouble(l -> l.distanceKm() == null ? Double.MAX_VALUE : l.distanceKm()))
                .limit(max)
                .toList();
    }

    @Transactional(readOnly = true)
    public LandmarkResponse get(Long id) {
        return toResponse(require(id));
    }

    // ------------------------------------------------------------------ writes

    @Transactional
    public LandmarkResponse create(LandmarkRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        Landmark landmark = new Landmark();
        apply(landmark, request, true);
        return toResponse(landmarkRepository.save(landmark));
    }

    @Transactional
    public LandmarkResponse update(Long id, LandmarkRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        Landmark landmark = require(id);
        apply(landmark, request, false);
        return toResponse(landmarkRepository.save(landmark));
    }

    @Transactional
    public void delete(Long id) {
        landmarkRepository.delete(require(id));
    }

    // ------------------------------------------------------------------ helpers

    private Landmark require(Long id) {
        return landmarkRepository.findById(id)
                .orElseThrow(() -> HazardMapException.notFound("Landmark " + id + " not found"));
    }

    private void apply(Landmark landmark, LandmarkRequest r, boolean creating) {
        String name = r.name() == null ? "" : r.name().trim();
        if (name.isEmpty()) {
            throw HazardMapException.badRequest("name is required");
        }
        if (name.length() > MAX_NAME_LENGTH) {
            throw HazardMapException.badRequest("name must be at most " + MAX_NAME_LENGTH + " characters");
        }
        if (r.landmarkType() == null) {
            throw HazardMapException.badRequest("landmarkType is required (BARANGAY_HALL or HEALTH_CENTER)");
        }
        if (r.landmarkType() == LandmarkType.EVACUATION_CENTER) {
            throw HazardMapException.badRequest(
                    "Evacuation centers are managed through the evacuation center API, not here. "
                            + "Use BARANGAY_HALL or HEALTH_CENTER.");
        }
        if (r.latitude() == null || r.longitude() == null) {
            throw HazardMapException.badRequest("latitude and longitude are required");
        }
        checkCoordinates(r.latitude(), r.longitude());

        String address = blankToNull(r.address());
        if (address != null && address.length() > MAX_ADDRESS_LENGTH) {
            throw HazardMapException.badRequest("address must be at most " + MAX_ADDRESS_LENGTH + " characters");
        }
        String contact = blankToNull(r.contactNumber());
        if (contact != null && contact.length() > MAX_CONTACT_LENGTH) {
            throw HazardMapException.badRequest("contactNumber must be at most " + MAX_CONTACT_LENGTH + " characters");
        }

        landmark.setName(name);
        landmark.setLandmarkType(r.landmarkType());
        landmark.setAddress(address);
        landmark.setContactNumber(contact);
        landmark.setLatitude(r.latitude());
        landmark.setLongitude(r.longitude());
        if (r.active() != null) {
            landmark.setActive(r.active());
        } else if (creating) {
            landmark.setActive(true);
        }
    }

    private static void checkCoordinates(double latitude, double longitude) {
        if (!Double.isFinite(latitude) || latitude < -90 || latitude > 90) {
            throw HazardMapException.badRequest("latitude must be between -90 and 90");
        }
        if (!Double.isFinite(longitude) || longitude < -180 || longitude > 180) {
            throw HazardMapException.badRequest("longitude must be between -180 and 180");
        }
    }

    private static String blankToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    /** Great-circle distance in kilometres. */
    static double haversineKm(double lat1, double lng1, double lat2, double lng2) {
        double dLat = Math.toRadians(lat2 - lat1);
        double dLng = Math.toRadians(lng2 - lng1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLng / 2) * Math.sin(dLng / 2);
        return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    private static LandmarkResponse withDistance(LandmarkResponse l, double km) {
        double rounded = Math.round(km * 100.0) / 100.0;
        return new LandmarkResponse(l.id(), l.source(), l.sourceId(), l.name(), l.landmarkType(), l.address(),
                l.contactNumber(), l.latitude(), l.longitude(), l.active(), l.capacity(), l.status(), l.color(),
                rounded);
    }

    private static LandmarkResponse toResponse(Landmark l) {
        return new LandmarkResponse(
                "landmark-" + l.getId(), "LANDMARK", l.getId(), l.getName(), l.getLandmarkType(),
                l.getAddress(), l.getContactNumber(), l.getLatitude(), l.getLongitude(), l.isActive(),
                null, null, l.getLandmarkType().getColor(), null);
    }

    private static LandmarkResponse toResponse(EvacuationCenter e) {
        return new LandmarkResponse(
                "evac-" + e.getId(), "EVACUATION_CENTER", e.getId(), e.getName(), LandmarkType.EVACUATION_CENTER,
                e.getAddress(), null, e.getLatitude(), e.getLongitude(), true,
                e.getEstimatedMaxCapacity(), e.getStatus(), LandmarkType.EVACUATION_CENTER.getColor(), null);
    }
}