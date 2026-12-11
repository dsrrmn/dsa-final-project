package com.barangay.drrm.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class HotlineService {

    public record Hotline(String id, String name, String number, String agency) {}

    private final Map<String, List<Hotline>> byAgency = new LinkedHashMap<>();

    public HotlineService() {
        byAgency.put("police", List.of(
            new Hotline("national-emergency", "National Emergency Hotline", "911", "police"),
            new Hotline("bacacay-police", "Bacacay Municipal Police Station", "0998-598-5935", "police"),
            new Hotline("pnp-albay", "PNP Albay Hotline", "0909 441 0630", "police"),
            new Hotline("pnp-bacacay", "PNP Bacacay Hotline", "0908 571 5110", "police")));
        byAgency.put("medical", List.of(
            new Hotline("provincial-health-office", "Provincial Health Office", "(052) 437 8150", "medical"),
            new Hotline("red-cross", "Philippine Red Cross", "0907-933-8303", "medical"),
            new Hotline("albay-ems", "Albay Emergency Medical Services", "0947-570-0332", "medical")));
        byAgency.put("fire", List.of(
            new Hotline("bfp-albay", "BFP Albay Hotline", "(052) 481 5013", "fire"),
            new Hotline("bfp-bacacay", "BFP Bacacay Hotline", "0917-524-0697", "fire")));
        byAgency.put("rescue", List.of(
            new Hotline("bacacay-mdrrmo", "Bacacay MDRRMO", "0917-516-0037", "rescue")));
        byAgency.put("barangay", List.of(
            new Hotline("lgu-bacacay", "LGU Bacacay", "0930-793-7842", "barangay"),
            new Hotline("bacacay-municipal-hall", "Bacacay Municipal Hall", "(052) 558-3243", "barangay")));
    }

    public List<Hotline> getByAgency(String agency) {
        return byAgency.getOrDefault(agency, List.of());
    }

    /** Lower-case and drop spaces/punctuation, so "0998 598" finds "0998-598-5935". */
    private static String normalize(String text) {
        return text.toLowerCase().replaceAll("[^a-z0-9]", "");
    }

    /** Every hotline whose name, agency or number contains the query (linear search). */
    public List<Hotline> search(String query) {
        String needle = normalize(query);
        List<Hotline> matches = new ArrayList<>();
        if (needle.isEmpty()) return matches;
        for (List<Hotline> group : byAgency.values()) {
            for (Hotline h : group) {
                if (normalize(h.name()).contains(needle)
                        || normalize(h.agency()).contains(needle)
                        || normalize(h.number()).contains(needle)) {
                    matches.add(h);
                }
            }
        }
        return matches;
    }
}