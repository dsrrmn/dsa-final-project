package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.service.GeoJsonSupport.Bounds;
import com.barangay.drrm.hazardmap.service.GeoJsonSupport.Polygon;
import com.barangay.drrm.hazardmap.model.HazardMapZone;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.repository.HazardMapEvacuationCenterRepository;
import com.barangay.drrm.model.EvacuationCenter;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Locale;
import java.util.Set;

/** Core logic for Subfeature 2 (offline map download). MapExportController calls it. */
@Service
public class MapExportService {

    public static final int DEFAULT_WIDTH = 1600;
    public static final int MIN_WIDTH = 1000;
    public static final int MAX_WIDTH = 3000;

    public enum Format {
        PNG("image/png", "png"),
        PDF("application/pdf", "pdf");

        private final String contentType;
        private final String extension;

        Format(String contentType, String extension) {
            this.contentType = contentType;
            this.extension = extension;
        }

        public String getContentType() {
            return contentType;
        }

        public String getExtension() {
            return extension;
        }

        public static Format parse(String value) {
            if (value == null || value.isBlank()) {
                return PNG;
            }
            return switch (value.trim().toLowerCase(Locale.ROOT)) {
                case "png" -> PNG;
                case "pdf" -> PDF;
                default -> throw HazardMapException.badRequest("format must be 'png' or 'pdf'");
            };
        }
    }

    public record ExportResult(byte[] bytes, String contentType, String fileName) {
    }

    private final HazardMapZoneService hazardMapZoneService;
    private final HazardMapEvacuationCenterRepository hazardMapEvacuationCenterRepository;
    private final HazardMapProperties hazardMapProperties;

    public MapExportService(HazardMapZoneService hazardMapZoneService,
                            HazardMapEvacuationCenterRepository hazardMapEvacuationCenterRepository,
                            HazardMapProperties hazardMapProperties) {
        this.hazardMapZoneService = hazardMapZoneService;
        this.hazardMapEvacuationCenterRepository = hazardMapEvacuationCenterRepository;
        this.hazardMapProperties = hazardMapProperties;
    }

    /**
     * @param types                    zone types to draw; null or empty means both
     * @param hazardType               when set, only danger zones of this hazard are drawn (safe zones stay)
     * @param viewport                 the map area to render (what the user is looking at); null fits all drawn zones
     * @param width                    image width in pixels, clamped to {@value #MIN_WIDTH}..{@value #MAX_WIDTH}
     * @param includeEvacuationCenters mark evacuation centers that fall inside the map area
     */
    @Transactional(readOnly = true)
    public ExportResult export(Format format, Collection<ZoneType> types, HazardType hazardType,
                               Bounds viewport, Integer width, boolean includeEvacuationCenters) {
        Set<ZoneType> wanted = (types == null || types.isEmpty())
                ? Set.of(ZoneType.SAFE, ZoneType.DANGER)
                : Set.copyOf(types);

        List<HazardMapZone> selected = hazardMapZoneService.findZones(null, null, true).stream()
                .filter(z -> wanted.contains(z.getZoneType()))
                .filter(z -> hazardType == null || z.getZoneType() == ZoneType.SAFE || z.getHazardType() == hazardType)
                .toList();

        List<HazardMapRenderer.Zone> renderZones = new ArrayList<>();
        Bounds all = null;
        for (HazardMapZone z : selected) {
            List<Polygon> polygons = GeoJsonSupport.parseStored(z.getGeometryGeoJson());
            renderZones.add(new HazardMapRenderer.Zone(z.getName(), z.getZoneType(), z.getRiskLevel(), polygons));
            Bounds b = GeoJsonSupport.boundsOf(polygons);
            all = all == null ? b : all.union(b);
        }

        Bounds view;
        if (viewport != null) {
            view = viewport;
        } else if (all != null) {
            view = all.pad(0.08);
        } else {
            throw HazardMapException.notFound("There are no active zones to draw. Add zones first, or relax the filters.");
        }

        List<HazardMapRenderer.Marker> markers = new ArrayList<>();
        if (includeEvacuationCenters) {
            for (EvacuationCenter c : hazardMapEvacuationCenterRepository.findAll()) {
                if (c.getLatitude() != null && c.getLongitude() != null
                        && view.contains(c.getLongitude(), c.getLatitude())) {
                    markers.add(new HazardMapRenderer.Marker(c.getName(), c.getLongitude(), c.getLatitude()));
                }
            }
        }

        int w = width == null ? DEFAULT_WIDTH : Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, width));
        String stamp = HazardMapProperties.stamp();
        String typeText = wanted.size() == 2 ? "Safe and danger zones"
                : (wanted.contains(ZoneType.SAFE) ? "Safe zones only" : "Danger zones only");
        String subtitle = typeText
                + (hazardType == null ? "" : " | Hazard: " + pretty(hazardType))
                + " | Generated " + stamp;
        String footnote = "Static snapshot for offline use. Boundaries are approximate; "
                + "always follow official instructions from the barangay DRRM office.";

        BufferedImage image;
        try {
            image = HazardMapRenderer.render(new HazardMapRenderer.Spec(
                    hazardMapProperties.getMapTitle(), subtitle, footnote, view, w, renderZones, markers));
        } catch (VirtualMachineError e) {
            throw e; // out of memory etc. must not be reported as a font problem
        } catch (RuntimeException | Error e) {
            // typically a missing font configuration on a minimal Linux image; see README
            throw new HazardMapException(HttpStatus.INTERNAL_SERVER_ERROR,
                    "Could not render the map image on the server. If this is a Linux container, "
                            + "install fontconfig and a font package (see the module README).", e);
        }

        try {
            byte[] bytes;
            if (format == Format.PDF) {
                bytes = HazardMapRenderer.SimplePdfWriter.fromImage(image,
                        hazardMapProperties.getMapTitle() + " - generated " + stamp);
            } else {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                if (!ImageIO.write(image, "png", out)) {
                    throw new IOException("No PNG writer available");
                }
                bytes = out.toByteArray();
            }
            String fileName = "barangay-hazard-map-" + HazardMapProperties.today() + "." + format.getExtension();
            return new ExportResult(bytes, format.getContentType(), fileName);
        } catch (IOException e) {
            throw new HazardMapException(HttpStatus.INTERNAL_SERVER_ERROR, "Could not encode the map file", e);
        }
    }

    private static String pretty(HazardType type) {
        String lower = type.name().toLowerCase(Locale.ROOT).replace('_', ' ');
        return Character.toUpperCase(lower.charAt(0)) + lower.substring(1);
    }

    /** Parses "minLng,minLat,maxLng,maxLat" (what Leaflet's map.getBounds().toBBoxString() produces). */
    public static Bounds parseBbox(String bbox) {
        if (bbox == null || bbox.isBlank()) {
            return null;
        }
        String[] parts = bbox.split(",");
        if (parts.length != 4) {
            throw HazardMapException.badRequest("bbox must be minLng,minLat,maxLng,maxLat");
        }
        double[] v = new double[4];
        for (int i = 0; i < 4; i++) {
            try {
                v[i] = Double.parseDouble(parts[i].trim());
            } catch (NumberFormatException e) {
                throw HazardMapException.badRequest("bbox must contain four numbers: minLng,minLat,maxLng,maxLat");
            }
            if (!Double.isFinite(v[i])) {
                throw HazardMapException.badRequest("bbox values must be finite numbers");
            }
        }
        if (v[0] < -180 || v[2] > 180 || v[1] < -90 || v[3] > 90) {
            throw HazardMapException.badRequest("bbox is outside valid longitude/latitude ranges");
        }
        if (v[0] >= v[2] || v[1] >= v[3]) {
            throw HazardMapException.badRequest("bbox needs minLng < maxLng and minLat < maxLat");
        }
        return new Bounds(v[0], v[1], v[2], v[3]);
    }
}
