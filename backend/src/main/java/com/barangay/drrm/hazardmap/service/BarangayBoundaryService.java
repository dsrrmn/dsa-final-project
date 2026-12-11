package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.BarangayBoundary;
import com.barangay.drrm.hazardmap.model.BoundaryDtos.BoundaryRequest;
import com.barangay.drrm.hazardmap.model.BoundaryDtos.BoundaryResponse;
import com.barangay.drrm.hazardmap.repository.BarangayBoundaryRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** Logic for the "Barangay Boundaries" map layer. BarangayBoundaryController calls it. */
@Service
public class BarangayBoundaryService {

    private static final int MAX_NAME_LENGTH = 150;
    private static final int MAX_CODE_LENGTH = 30;
    /** Outline colour/weight hints for the frontend; the boundary is drawn unfilled so zones show through. */
    private static final String OUTLINE_COLOR = "#1e3a8a";
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final BarangayBoundaryRepository boundaryRepository;

    public BarangayBoundaryService(BarangayBoundaryRepository boundaryRepository) {
        this.boundaryRepository = boundaryRepository;
    }

    // ------------------------------------------------------------------ reads

    @Transactional(readOnly = true)
    public List<BoundaryResponse> list(boolean activeOnly) {
        return find(activeOnly).stream().map(BarangayBoundaryService::toResponse).toList();
    }

    /** GeoJSON FeatureCollection, one Feature per barangay boundary. */
    @Transactional(readOnly = true)
    public ObjectNode featureCollection(boolean activeOnly) {
        ObjectNode collection = MAPPER.createObjectNode();
        collection.put("type", "FeatureCollection");
        ArrayNode features = collection.putArray("features");
        for (BarangayBoundary b : find(activeOnly)) {
            ObjectNode feature = features.addObject();
            feature.put("type", "Feature");
            feature.put("id", b.getId());
            feature.set("geometry", GeoJsonSupport.readStored(b.getGeometryGeoJson()));
            ObjectNode props = feature.putObject("properties");
            props.put("id", b.getId());
            props.put("name", b.getName());
            props.put("barangayCode", b.getBarangayCode());
            props.put("active", b.isActive());
            props.put("color", OUTLINE_COLOR);
            props.put("fillOpacity", 0.0);
        }
        return collection;
    }

    @Transactional(readOnly = true)
    public BoundaryResponse get(Long id) {
        return toResponse(require(id));
    }

    // ------------------------------------------------------------------ writes

    @Transactional
    public BoundaryResponse create(BoundaryRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        BarangayBoundary boundary = new BarangayBoundary();
        apply(boundary, request, true);
        return toResponse(boundaryRepository.save(boundary));
    }

    /** The geometry is kept when {@code geometry} is omitted. */
    @Transactional
    public BoundaryResponse update(Long id, BoundaryRequest request) {
        if (request == null) {
            throw HazardMapException.badRequest("Request body is required");
        }
        BarangayBoundary boundary = require(id);
        apply(boundary, request, false);
        return toResponse(boundaryRepository.save(boundary));
    }

    @Transactional
    public void delete(Long id) {
        boundaryRepository.delete(require(id));
    }

    // ------------------------------------------------------------------ helpers

    private List<BarangayBoundary> find(boolean activeOnly) {
        return boundaryRepository.findAllByOrderByNameAscIdAsc().stream()
                .filter(b -> !activeOnly || b.isActive())
                .toList();
    }

    private BarangayBoundary require(Long id) {
        return boundaryRepository.findById(id)
                .orElseThrow(() -> HazardMapException.notFound("Barangay boundary " + id + " not found"));
    }

    private void apply(BarangayBoundary boundary, BoundaryRequest r, boolean creating) {
        String name = r.name() == null ? "" : r.name().trim();
        if (name.isEmpty()) {
            throw HazardMapException.badRequest("name is required");
        }
        if (name.length() > MAX_NAME_LENGTH) {
            throw HazardMapException.badRequest("name must be at most " + MAX_NAME_LENGTH + " characters");
        }
        String code = r.barangayCode() == null ? null : r.barangayCode().trim();
        if (code != null && code.isEmpty()) {
            code = null;
        }
        if (code != null && code.length() > MAX_CODE_LENGTH) {
            throw HazardMapException.badRequest("barangayCode must be at most " + MAX_CODE_LENGTH + " characters");
        }

        JsonNode geometry = r.geometry();
        boolean hasGeometry = geometry != null && !geometry.isNull();
        if (!hasGeometry && creating) {
            throw HazardMapException.badRequest("geometry is required (GeoJSON Polygon or MultiPolygon)");
        }
        if (hasGeometry) {
            // same validation/normalisation as the hazard zones
            boundary.setGeometryGeoJson(HazardMapZoneService.normalizeGeometry(geometry));
        }

        boundary.setName(name);
        boundary.setBarangayCode(code);
        if (r.active() != null) {
            boundary.setActive(r.active());
        } else if (creating) {
            boundary.setActive(true);
        }
    }

    private static BoundaryResponse toResponse(BarangayBoundary b) {
        return new BoundaryResponse(
                b.getId(), b.getName(), b.getBarangayCode(), b.isActive(),
                GeoJsonSupport.readStored(b.getGeometryGeoJson()), b.getCreatedAt(), b.getUpdatedAt());
    }
}