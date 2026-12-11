package com.barangay.drrm.config;

import com.barangay.drrm.model.BarangayDemographic;
import com.barangay.drrm.repository.BarangayDemographicRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Records can only be edited from the app, not added, so an empty table would leave nothing
 * to edit. When the table is empty this adds one barangay-wide record with the numbers the
 * dashboard showed before it read from the database. It never touches a table that has rows.
 */
@Component
public class DemographicSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemographicSeeder.class);

    private final BarangayDemographicRepository repository;

    public DemographicSeeder(BarangayDemographicRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (repository.count() > 0) {
            return;
        }
        BarangayDemographic record = new BarangayDemographic();
        record.setPurokName("Barangay total");
        record.setTotalPopulation(10324);
        record.setSeniorCitizens(3473);
        record.setPwdCount(3185);
        record.setPregnantWomen(569);
        record.setInfantsToddlers(0);
        repository.save(record);
        log.info("barangay_demographics was empty; added a \"Barangay total\" record to edit.");
    }
}
