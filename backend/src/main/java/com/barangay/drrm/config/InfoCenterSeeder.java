package com.barangay.drrm.config;

import com.barangay.drrm.model.CareItem;
import com.barangay.drrm.model.EducationalFact;
import com.barangay.drrm.model.FirstAidProcedure;
import com.barangay.drrm.model.GoBagItem;
import com.barangay.drrm.model.InformationCenter;
import com.barangay.drrm.repository.EduFactRepo;
import com.barangay.drrm.repository.FirstAidProcedureRepo;
import com.barangay.drrm.repository.GoBagItemRepo;
import com.barangay.drrm.repository.InformationCenterRepo;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.util.ArrayList;
import java.util.List;

/**
 * Fills the Information Center tables with their starting content
 * (from src/main/resources/seed/*.json) when the app starts.
 * A table is only filled while it is empty, so edited data is never overwritten.
 */
@Component
public class InfoCenterSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(InfoCenterSeeder.class);

    private final ObjectMapper objectMapper;
    private final GoBagItemRepo goBagItems;
    private final FirstAidProcedureRepo firstAid;
    private final EduFactRepo facts;
    private final InformationCenterRepo guides;

    public InfoCenterSeeder(ObjectMapper objectMapper,
                            GoBagItemRepo goBagItems,
                            FirstAidProcedureRepo firstAid,
                            EduFactRepo facts,
                            InformationCenterRepo guides) {
        this.objectMapper = objectMapper;
        this.goBagItems = goBagItems;
        this.firstAid = firstAid;
        this.facts = facts;
        this.guides = guides;
    }

    // Shapes of the JSON seed files
    record FirstAidSeed(String slug, String title, List<CareItem> steps,
                        List<CareItem> dos, List<CareItem> donts) {
    }

    record FactSeed(String disasterType, String title, String fact, String imageUrl) {
    }

    record GuideSectionSeed(String title, List<String> items) {
    }

    record GuidePhaseSeed(String disasterType, String phase, String intro,
                          List<GuideSectionSeed> sections) {
    }

    @Override
    public void run(String... args) {
        seedGoBagItems();
        seedFirstAid();
        seedFacts();
        seedGuides();
    }

    private void seedGoBagItems() {
        if (goBagItems.count() > 0) {
            return;
        }
        List<String> names = read("go-bag-items.json", new TypeReference<>() {
        });
        List<GoBagItem> items = new ArrayList<>();
        for (int i = 0; i < names.size(); i++) {
            items.add(new GoBagItem(names.get(i), i + 1));
        }
        goBagItems.saveAll(items);
        log.info("Seeded {} go-bag items", items.size());
    }

    private void seedFirstAid() {
        if (firstAid.count() > 0) {
            return;
        }
        List<FirstAidSeed> seeds = read("first-aid-procedures.json", new TypeReference<>() {
        });
        List<FirstAidProcedure> procedures = new ArrayList<>();
        for (int i = 0; i < seeds.size(); i++) {
            FirstAidSeed seed = seeds.get(i);
            procedures.add(new FirstAidProcedure(seed.slug(), seed.title(),
                    seed.steps(), seed.dos(), seed.donts(), i + 1));
        }
        firstAid.saveAll(procedures);
        log.info("Seeded {} first aid procedures", procedures.size());
    }

    private void seedFacts() {
        if (facts.count() > 0) {
            return;
        }
        List<FactSeed> seeds = read("educational-facts.json", new TypeReference<>() {
        });
        List<EducationalFact> rows = new ArrayList<>();
        for (int i = 0; i < seeds.size(); i++) {
            FactSeed seed = seeds.get(i);
            rows.add(new EducationalFact(seed.disasterType(), seed.title(),
                    seed.fact(), seed.imageUrl(), i + 1));
        }
        facts.saveAll(rows);
        log.info("Seeded {} educational facts", rows.size());
    }

    // One row per section (items joined one per line), plus one intro row
    // for phases that have a lead sentence.
    private void seedGuides() {
        if (guides.count() > 0) {
            return;
        }
        List<GuidePhaseSeed> phases = read("preparedness-guides.json", new TypeReference<>() {
        });
        List<InformationCenter> rows = new ArrayList<>();
        int order = 1;
        for (GuidePhaseSeed phase : phases) {
            if (phase.intro() != null) {
                InformationCenter intro = new InformationCenter(phase.disasterType(),
                        phase.phase(), "Intro", phase.intro(), order++);
                intro.setIsIntro(true);
                rows.add(intro);
            }
            for (GuideSectionSeed section : phase.sections()) {
                rows.add(new InformationCenter(phase.disasterType(), phase.phase(),
                        section.title(), String.join("\n", section.items()), order++));
            }
        }
        guides.saveAll(rows);
        log.info("Seeded {} preparedness guide records", rows.size());
    }

    private <T> T read(String fileName, TypeReference<T> type) {
        try (InputStream in = new ClassPathResource("seed/" + fileName).getInputStream()) {
            return objectMapper.readValue(in, type);
        } catch (IOException e) {
            throw new UncheckedIOException("Could not read seed file " + fileName, e);
        }
    }
}
