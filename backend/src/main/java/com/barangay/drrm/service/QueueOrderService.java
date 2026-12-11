package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefRequestRepository;
import org.springframework.stereotype.Service;

import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.PriorityQueue;

/**
 * Decides who is served next. The queue number a household sees is its CURRENT place in line:
 *
 *   1. priority     HIGH -> MEDIUM -> LOW
 *   2. then         first come, first served (earliest submittedAt)
 *
 * So when a HIGH household submits after a LOW one, the HIGH one gets the smaller number
 * and everyone behind it moves down by one. Numbers are worked out fresh on every read,
 * so they are always correct without updating rows in the database.
 * Only UNCLAIMED requests are in line; once claimed, a request leaves the queue.
 */
@Service
public class QueueOrderService {

    private final ReliefRequestRepository reliefRequestRepository;

    public QueueOrderService(ReliefRequestRepository reliefRequestRepository) {
        this.reliefRequestRepository = reliefRequestRepository;
    }

    /** HIGH = 0, MEDIUM = 1, LOW / anything else = 2. Lower is served first. */
    public static int priorityRank(String level) {
        if (level == null) return 2;
        return switch (level.toUpperCase(Locale.ROOT)) {
            case "HIGH" -> 0;
            case "MEDIUM" -> 1;
            default -> 2;
        };
    }

    /** Serving order: priority, then earliest submission, then id as a final tie-breaker. */
    public static final Comparator<ReliefRequest> SERVING_ORDER = Comparator
            .comparingInt((ReliefRequest r) -> priorityRank(r.getPriorityLevel()))
            .thenComparing(ReliefRequest::getSubmittedAt, Comparator.nullsLast(Comparator.<OffsetDateTime>naturalOrder()))
            .thenComparing(ReliefRequest::getId, Comparator.nullsLast(Comparator.<Long>naturalOrder()));

    public static boolean isWaiting(ReliefRequest request) {
        return !"CLAIMED".equalsIgnoreCase(request.getClaimStatus()) && !request.isArchived();
    }

    /**
     * Everyone still waiting, in serving order. Index 0 is queue number 1.
     * Built with a priority queue (binary heap): each poll() removes the next household to serve.
     */
    public List<ReliefRequest> servingOrder() {
        PriorityQueue<ReliefRequest> waiting = new PriorityQueue<>(SERVING_ORDER);
        for (ReliefRequest request : reliefRequestRepository.findAll()) {
            if (isWaiting(request)) {
                waiting.add(request);
            }
        }
        List<ReliefRequest> ordered = new ArrayList<>(waiting.size());
        while (!waiting.isEmpty()) {
            ordered.add(waiting.poll());
        }
        return ordered;
    }

    /** Current queue number (1, 2, 3, ...) of a reference number, or null if it is claimed or unknown. */
    public Integer queueNumberOf(String referenceNumber) {
        if (referenceNumber == null) return null;
        List<ReliefRequest> ordered = servingOrder();
        for (int i = 0; i < ordered.size(); i++) {
            if (referenceNumber.equals(ordered.get(i).getReferenceNumber())) {
                return i + 1;
            }
        }
        return null;
    }
}
