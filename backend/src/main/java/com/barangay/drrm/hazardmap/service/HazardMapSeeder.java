package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.HazardMapZone;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.RiskLevel;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.repository.HazardMapZoneRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * DEVELOPMENT ONLY. Inserts a few clearly-labelled SAMPLE zones so the frontend has
 * something to draw before the real barangay boundaries are digitised. Off by default; enable with
 * {@code drrm.hazardmap.seed-sample-data=true}. Does nothing if any zone already exists.
 *
 * <p>The coordinates are placeholders near Bacacay, NOT the real barangay.
 */
@Component
@ConditionalOnProperty(prefix = "drrm.hazardmap", name = "seed-sample-data", havingValue = "true")
public class HazardMapSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(HazardMapSeeder.class);
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final HazardMapZoneRepository hazardMapZoneRepository;

    public HazardMapSeeder(HazardMapZoneRepository hazardMapZoneRepository) {
        this.hazardMapZoneRepository = hazardMapZoneRepository;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (hazardMapZoneRepository.count() > 0) {
            log.info("Hazard map sample data skipped: zones already exist");
            return;
        }

        zone("SAMPLE Flood-prone Area", ZoneType.DANGER, HazardType.FLOOD, RiskLevel.HIGH,
                "SAMPLE DATA. Replace with the real surveyed boundary.",
                rect(123.7890, 13.2915, 123.7940, 13.2945));
        zone("SAMPLE Landslide-prone Slope", ZoneType.DANGER, HazardType.LANDSLIDE, RiskLevel.MODERATE,
                "SAMPLE DATA. Replace with the real surveyed boundary.",
                rect(123.7850, 13.2955, 123.7900, 13.2990));
        zone("SAMPLE Safe Zone", ZoneType.SAFE, null, null,
                "SAMPLE DATA. Replace with the real surveyed boundary.",
                rect(123.7950, 13.2915, 123.8005, 13.2975));

        log.info("Hazard map SAMPLE zones inserted (3 zones)");
    }

    private HazardMapZone zone(String name, ZoneType type, HazardType hazard, RiskLevel risk,
                               String description, String geometryJson) throws JsonProcessingException {
        HazardMapZone z = new HazardMapZone();
        z.setName(name);
        z.setZoneType(type);
        z.setHazardType(hazard);
        z.setRiskLevel(risk);
        z.setDescription(description);
        z.setGeometryGeoJson(GeoJsonSupport.normalizeToString(MAPPER.readTree(geometryJson)));
        z.setActive(true);
        return hazardMapZoneRepository.save(z);
    }

    private static String rect(double minLng, double minLat, double maxLng, double maxLat) {
        return String.format(Locale.ROOT,
                "{\"type\":\"Polygon\",\"coordinates\":[[[%s,%s],[%s,%s],[%s,%s],[%s,%s],[%s,%s]]]}",
                minLng, minLat, maxLng, minLat, maxLng, maxLat, minLng, maxLat, minLng, minLat);
    }
}
