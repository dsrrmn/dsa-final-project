package com.barangay.drrm.controller;

import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.model.Sponsor;
import com.barangay.drrm.repository.SponsorLogoRepository;
import com.barangay.drrm.repository.SponsorRepository;
import com.barangay.drrm.service.SponsorCategories;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * Public sponsor data for the Sponsors carousel, Donated Relief Items and View All Goods.
 * GET /api/sponsors            every sponsor with its items and total units
 * GET /api/sponsors/{id}/logo  the sponsor's uploaded logo (404 if none)
 * Editing is on the admin side: AdminSponsorController.
 */
@RestController
@RequestMapping("/api/sponsors")
public class SponsorController {

    private final SponsorRepository sponsorRepository;
    private final SponsorLogoRepository logoRepository;

    public SponsorController(SponsorRepository sponsorRepository, SponsorLogoRepository logoRepository) {
        this.sponsorRepository = sponsorRepository;
        this.logoRepository = logoRepository;
    }

    // What the frontend receives (matches frontend/src/services/sponsors.ts)
    public record ItemView(Long id, String name, String category, int quantity, String unit, Long inventoryItemId) {
    }

    /** logoUrl: path under /api of the uploaded logo, or null to use the built-in logo for known codes. */
    public record SponsorView(Long id, String code, String name, String description, String logoUrl,
                              int totalUnits, List<ItemView> items) {
    }

    @GetMapping
    public List<SponsorView> getSponsors() {
        return sponsorRepository.findAll().stream()
                .sorted((a, b) -> Long.compare(a.getId(), b.getId()))
                .map(SponsorController::toView)
                .toList();
    }

    @GetMapping("/{id}/logo")
    public ResponseEntity<byte[]> logo(@PathVariable Long id) {
        return logoRepository.findById(id)
                .map(logo -> ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(logo.getContentType()))
                        // The URL changes with every upload (?v=...), so it can be cached for a long time.
                        .cacheControl(CacheControl.maxAge(Duration.ofDays(30)).cachePublic())
                        .header("X-Content-Type-Options", "nosniff")
                        .body(logo.getData()))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /** Body of POST and PUT (admin Manage Relief Sponsors & Donations). */
    // Adding, editing and removing sponsors is in AdminSponsorController (/api/admin/sponsors), which also
    // checks each item against Inventory > Items and moves stock by the difference.

    public static SponsorView toView(Sponsor s) {
        List<ItemView> items = s.getItems().stream()
                .map(SponsorController::toView)
                .toList();
        int total = items.stream().mapToInt(ItemView::quantity).sum();
        String logoUrl = s.getLogoVersion() == null ? null : "/sponsors/" + s.getId() + "/logo?v=" + s.getLogoVersion();
        return new SponsorView(s.getId(), s.getCode(), s.getName(), s.getDescription(), logoUrl, total, items);
    }

    private static ItemView toView(DonationItem i) {
        return new ItemView(i.getId(), i.getName(), SponsorCategories.normalize(i.getCategory()),
                i.getQuantity() == null ? 0 : i.getQuantity(), i.getUnit(), i.getInventoryItemId());
    }
}
