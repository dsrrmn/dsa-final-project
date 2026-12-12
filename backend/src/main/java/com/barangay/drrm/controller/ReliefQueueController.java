package com.barangay.drrm.controller;

import com.barangay.drrm.model.ReliefBatch;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.service.QueueOrderService;
import com.barangay.drrm.service.ReliefBatchService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/**
 * Public queue shown on the Relief Goods Distribution page.
 * GET /api/relief-requests/public-queue
 *
 * Unclaimed requests in serving order (see QueueOrderService). queueNumber is each
 * household's current place in line, so it shifts when a higher-priority request arrives.
 * Schedule and site come from the request's batch (set on the admin Distribution Configuration).
 * Returns each household's reference number (the public Queue list, Figma 2117:10924) and name
 * (the dashboard Now Serving banners).
 * No contact numbers, ages or ID files are returned.
 *
 * GET /api/relief-requests/registration-status  -> is the form open, is the batch full, batch details
 */
@RestController
@RequestMapping("/api/relief-requests")
public class ReliefQueueController {

    private final QueueOrderService queueOrder;
    private final ReliefBatchService batches;

    public ReliefQueueController(QueueOrderService queueOrder, ReliefBatchService batches) {
        this.queueOrder = queueOrder;
        this.batches = batches;
    }

    @GetMapping("/registration-status")
    public ReliefBatchService.RegistrationStatus registrationStatus() {
        return batches.status();
    }

    /** One row of the public queue (matches frontend/src/services/reliefRequests.ts). */
    public record QueueEntryView(
            String referenceNumber,
            String name,
            String priorityLevel,
            Integer queueNumber,
            LocalDate scheduleDate,
            LocalTime scheduleTime,
            String site) {
    }

    @GetMapping("/public-queue")
    public List<QueueEntryView> getQueue() {
        List<ReliefRequest> ordered = queueOrder.servingOrder();
        Map<Integer, ReliefBatch> batchMap = batches.batchesByNumber();
        List<QueueEntryView> rows = new ArrayList<>(ordered.size());
        for (int i = 0; i < ordered.size(); i++) {
            ReliefRequest request = ordered.get(i);
            ReliefBatchService.Schedule schedule = ReliefBatchService.scheduleFor(request, batchMap);
            rows.add(new QueueEntryView(
                    request.getDisplayReference(),
                    ReliefBatchService.toNameCase(request.getRepresentativeName()),
                    request.getPriorityLevel(),
                    i + 1, // current place in line
                    schedule.date(),
                    schedule.time(),
                    schedule.site()));
        }
        return rows;
    }
}
