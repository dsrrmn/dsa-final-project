package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefBatch;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import com.barangay.drrm.service.QueueOrderService;
import com.barangay.drrm.service.ReliefBatchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Public name search (the search box on the Relief Goods Distribution page).
 * GET /api/relief-requests/search?name=juan
 *   200 -> up to 20 matching households still on the list, waiting ones first
 *   400 -> fewer than 2 letters typed
 * Each result shows the name, priority, status, current queue number, schedule and site.
 * Reference numbers are not returned (they are shown on the admin page only).
 */
@RestController
@RequestMapping("/api/relief-requests")
public class ReliefRequestSearchController {

    private static final int MAX_RESULTS = 20;

    private final ReliefRequestRepository reliefRequestRepository;
    private final QueueOrderService queueOrder;
    private final ReliefBatchService batches;

    public ReliefRequestSearchController(ReliefRequestRepository reliefRequestRepository,
                                         QueueOrderService queueOrder,
                                         ReliefBatchService batches) {
        this.reliefRequestRepository = reliefRequestRepository;
        this.queueOrder = queueOrder;
        this.batches = batches;
    }

    /** What the frontend receives (matches frontend/src/services/reliefRequests.ts). */
    public record NameSearchResult(
            String name,
            String priorityLevel,
            String claimStatus,
            Integer queueNumber,
            LocalDate distributionDate,
            LocalTime scheduleTime,
            String site) {
    }

    /** "  JUAN  dela." -> "juan dela" */
    private static String searchKey(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT).replaceAll("[^\\p{L} ]", " ").replaceAll("\\s+", " ").trim();
    }

    @GetMapping("/search")
    public ResponseEntity<List<NameSearchResult>> searchByName(@RequestParam(required = false) String name) {
        String query = searchKey(name);
        if (query.replace(" ", "").length() < 2) {
            return ResponseEntity.badRequest().build();
        }
        String[] words = query.split(" ");

        // Waiting households in serving order (with their live queue number), then claimed ones still on the list.
        List<ReliefRequest> candidates = new ArrayList<>(queueOrder.servingOrder());
        Map<Long, Integer> placeInLine = new HashMap<>();
        for (int i = 0; i < candidates.size(); i++) {
            placeInLine.put(candidates.get(i).getId(), i + 1);
        }
        reliefRequestRepository.findAll().stream()
                .filter(r -> !r.isArchived() && !QueueOrderService.isWaiting(r))
                .forEach(candidates::add);

        Map<Integer, ReliefBatch> batchMap = batches.batchesByNumber();
        List<NameSearchResult> results = new ArrayList<>();
        for (ReliefRequest request : candidates) {
            String fullName = searchKey(request.getRepresentativeName());
            boolean allWordsFound = true;
            for (String word : words) {
                if (!fullName.contains(word)) {
                    allWordsFound = false;
                    break;
                }
            }
            if (!allWordsFound) continue;

            ReliefBatchService.Schedule schedule = ReliefBatchService.scheduleFor(request, batchMap);
            results.add(new NameSearchResult(
                    ReliefBatchService.toNameCase(request.getRepresentativeName()),
                    request.getPriorityLevel(),
                    request.getClaimStatus(),
                    placeInLine.get(request.getId()),
                    schedule.date(),
                    schedule.time(),
                    schedule.site()));
            if (results.size() == MAX_RESULTS) break;
        }
        return ResponseEntity.ok(results);
    }
}
