package com.barangay.drrm.config;

import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.repository.SponsorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Inserts the sponsors from the UI design the first time the app starts.
 * It does nothing if the sponsors table already has rows.
 */
@Component
public class SponsorDataSeeder implements CommandLineRunner {

    private final SponsorRepository sponsorRepository;

    public SponsorDataSeeder(SponsorRepository sponsorRepository) {
        this.sponsorRepository = sponsorRepository;
    }

    @Override
    public void run(String... args) {
        if (sponsorRepository.count() > 0) return;

        Sponsor dswd = new Sponsor("dswd", "DSWD",
                "Department of Social Welfare and Development");
        dswd.addItem(new DonationItem("Family Food Packs (Rice, Canned Goods, Coffee)", "FOOD", 500, "packs"));
        dswd.addItem(new DonationItem("Complete Hygiene & Sanitation Kits", "HYGIENE", 200, "kits"));
        dswd.addItem(new DonationItem("Foldable Sleeping Mats & Blankets", "SHELTER", 150, "sets"));

        Sponsor redCross = new Sponsor("redcross", "Philippine Red Cross",
                "Philippine Red Cross - Camarines Sur Chapter");
        redCross.addItem(new DonationItem("Potable Drinking Water (6L Gallons)", "WATER", 350, "gallons"));
        redCross.addItem(new DonationItem("Emergency First Aid & Trauma Kits", "MEDICAL", 120, "kits"));
        redCross.addItem(new DonationItem("Thermal Rescue Blankets", "SHELTER", 250, "pcs"));

        Sponsor sm = new Sponsor("smfoundation", "SM Foundation",
                "SM Foundation Inc. - Operation Tulong Express");
        sm.addItem(new DonationItem("Kalinga Packs (5kg Rice & Noodles)", "FOOD", 400, "packs"));
        sm.addItem(new DonationItem("Multivitamins & Pediatric Medicine Packs", "MEDICAL", 180, "boxes"));
        sm.addItem(new DonationItem("Bottled Mineral Water (500ml x 24)", "WATER", 220, "cases"));

        sponsorRepository.saveAll(List.of(dswd, redCross, sm));
    }
}
