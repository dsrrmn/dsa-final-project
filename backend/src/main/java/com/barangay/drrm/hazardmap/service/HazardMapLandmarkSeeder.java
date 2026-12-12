package com.barangay.drrm.hazardmap.service;

import com.barangay.drrm.hazardmap.model.BarangayBoundary;
import com.barangay.drrm.hazardmap.model.Landmark;
import com.barangay.drrm.hazardmap.model.LandmarkType;
import com.barangay.drrm.hazardmap.repository.BarangayBoundaryRepository;
import com.barangay.drrm.hazardmap.repository.LandmarkRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.Locale;

/**
 * DEVELOPMENT ONLY. Same switch as HazardMapSeeder ({@code drrm.hazardmap.seed-sample-data=true}).
 * Inserts SAMPLE landmarks and a SAMPLE barangay outline around the placeholder zones so the map
 * layers have something to draw. Replace with the real surveyed data.
 */
@Component
@ConditionalOnProperty(prefix = "drrm.hazardmap", name = "seed-sample-data", havingValue = "true")
public class HazardMapLandmarkSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(HazardMapLandmarkSeeder.class);
    private static final ObjectMapper MAPPER = new ObjectMapper();

    private final LandmarkRepository landmarkRepository;
    private final BarangayBoundaryRepository boundaryRepository;

    public HazardMapLandmarkSeeder(LandmarkRepository landmarkRepository,
                                   BarangayBoundaryRepository boundaryRepository) {
        this.landmarkRepository = landmarkRepository;
        this.boundaryRepository = boundaryRepository;
    }

    @Override
    public void run(ApplicationArguments args) throws Exception {
        if (landmarkRepository.count() == 0) {
            landmark("SAMPLE Barangay Hall", LandmarkType.BARANGAY_HALL, 13.2944, 123.7921, "0917-555-0101");
            landmark("SAMPLE Barangay Health Center", LandmarkType.HEALTH_CENTER, 13.2928, 123.7905, "0917-555-0102");
            log.info("Hazard map SAMPLE landmarks inserted (2)");
        }
        if (boundaryRepository.count() == 0) {
            BarangayBoundary b = new BarangayBoundary();
            b.setName("SAMPLE Barangay Boundary");
            b.setGeometryGeoJson(GeoJsonSupport.normalizeToString(MAPPER.readTree(rect(123.7889, 13.2932, 123.7968, 13.2962))));
            b.setActive(true);
            boundaryRepository.save(b);
            log.info("Hazard map SAMPLE barangay boundary inserted (1)");
        }
    }

    private void landmark(String name, LandmarkType type, double lat, double lng, String contact) {
        Landmark l = new Landmark();
        l.setName(name);
        l.setLandmarkType(type);
        l.setAddress("SAMPLE DATA");
        l.setContactNumber(contact);
        l.setLatitude(lat);
        l.setLongitude(lng);
        l.setActive(true);
        landmarkRepository.save(l);
    }

    private static String rect(double minLng, double minLat, double maxLng, double maxLat) {
        return String.format(Locale.ROOT,
                "{\"type\":\"Polygon\",\"coordinates\":[[[%s,%s],[%s,%s],[%s,%s],[%s,%s],[%s,%s]]]}",
                minLng, minLat, maxLng, minLat, maxLng, maxLat, minLng, maxLat, minLng, minLat);
    }
}