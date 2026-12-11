package com.barangay.drrm.service;

import com.barangay.drrm.model.ReliefBatch;
import com.barangay.drrm.model.ReliefRequest;
import com.barangay.drrm.repository.ReliefBatchRepository;
import com.barangay.drrm.repository.ReliefRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.Year;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Relief batches: which batch is current, whether registration is open, capacity,
 * opening / closing (the admin's banner switch) and each request's schedule and site.
 */
@Service
public class ReliefBatchService {

    /** Held while checking capacity and saving a request, so two last-slot submissions can't both get in. */
    public static final Object REGISTRATION_LOCK = new Object();

    private final ReliefBatchRepository batchRepository;
    private final ReliefRequestRepository requestRepository;
    private final CurrentDistributionService currentDistribution;
    private final SecureRandom random = new SecureRandom();

    public ReliefBatchService(ReliefBatchRepository batchRepository,
                              ReliefRequestRepository requestRepository,
                              CurrentDistributionService currentDistribution) {
        this.batchRepository = batchRepository;
        this.requestRepository = requestRepository;
        this.currentDistribution = currentDistribution;
    }

    /* ------------------------------------------------------------------ current batch */

    /**
     * The newest batch. The first time, batch 1 is created (closed, never opened) with the date,
     * location and capacity of the existing relief distribution, so the admin can open it.
     */
    @Transactional
    public synchronized ReliefBatch current() {
        return batchRepository.findTopByOrderByBatchNumberDesc().orElseGet(() -> {
            ReliefBatch first = new ReliefBatch();
            first.setBatchNumber(1);
            currentDistribution.current().ifPresent(d -> {
                first.setDistributionDate(d.getDistributionDate());
                first.setLocation(d.getLocation());
                Integer capacity = d.getCapacity();
                first.setCapacity(capacity);
            });
            first.setActive(false);
            return batchRepository.save(first);
        });
    }

    /** Households registered in a batch (claimed or not). */
    public long registeredIn(int batchNumber) {
        return requestRepository.findAll().stream().filter(r -> r.batchOrFirst() == batchNumber).count();
    }

    public record RegistrationStatus(
            boolean open,
            boolean full,
            int batchNumber,
            Integer capacity,
            long registered,
            Integer remaining,
            long waiting,
            LocalDate distributionDate,
            LocalTime scheduleTime,
            String location) {
    }

    /** Whether the public form can be used right now, and the batch details. */
    public RegistrationStatus status() {
        ReliefBatch batch = current();
        long registered = registeredIn(batch.getBatchNumber());
        Integer capacity = batch.getCapacity();
        boolean full = capacity != null && registered >= capacity;
        Integer remaining = capacity == null ? null : (int) Math.max(0, capacity - registered);
        long waiting = requestRepository.findAll().stream()
                .filter(r -> !r.isArchived() && QueueOrderService.isWaiting(r))
                .count();
        return new RegistrationStatus(batch.isActive(), full, batch.getBatchNumber(), capacity, registered,
                remaining, waiting, batch.getDistributionDate(), batch.getScheduleTime(), batch.getLocation());
    }

    /* ------------------------------------------------------------------ banner switch */

    /**
     * Banner ON. Opens the current batch if it was never opened (the very first batch);
     * otherwise starts the next batch, copying the previous date, time, site, capacity and bundle.
     */
    @Transactional
    public synchronized ReliefBatch activate() {
        ReliefBatch batch = current();
        if (batch.isActive()) {
            return batch;
        }
        if (batch.getOpenedAt() != null) {
            ReliefBatch next = new ReliefBatch();
            next.setBatchNumber(batch.getBatchNumber() + 1);
            next.setDistributionDate(batch.getDistributionDate());
            next.setScheduleTime(batch.getScheduleTime());
            next.setLocation(batch.getLocation());
            next.setCapacity(batch.getCapacity());
            next.setBundleId(batch.getBundleId());
            batch = next;
        }
        batch.setActive(true);
        batch.setOpenedAt(OffsetDateTime.now());
        batch.setClosedAt(null);
        return batchRepository.save(batch);
    }

    /** Banner OFF. Closes registration and clears every claimed record from the admin list (archived, not deleted). */
    @Transactional
    public synchronized ReliefBatch deactivate() {
        ReliefBatch batch = current();
        if (batch.isActive()) {
            batch.setActive(false);
            batch.setClosedAt(OffsetDateTime.now());
            batch = batchRepository.save(batch);
        }
        List<ReliefRequest> claimed = new ArrayList<>();
        for (ReliefRequest request : requestRepository.findAll()) {
            if (!request.isArchived() && !QueueOrderService.isWaiting(request)) {
                request.setArchived(true);
                claimed.add(request);
            }
        }
        requestRepository.saveAll(claimed);
        return batch;
    }

    /* ------------------------------------------------------------------ configuration */

    /** Saves the Distribution Configuration of the current batch. Values are validated by the caller. */
    @Transactional
    public synchronized ReliefBatch updateConfig(LocalDate date, LocalTime time, String location, Integer capacity,
                                                 Long bundleId) {
        ReliefBatch batch = current();
        batch.setBundleId(bundleId);
        batch.setDistributionDate(date);
        batch.setScheduleTime(time);
        batch.setLocation(location);
        batch.setCapacity(capacity);
        return batchRepository.save(batch);
    }

    /* ------------------------------------------------------------------ schedule and site */

    public record Schedule(LocalDate date, LocalTime time, String site) {
    }

    public Map<Integer, ReliefBatch> batchesByNumber() {
        Map<Integer, ReliefBatch> map = new HashMap<>();
        for (ReliefBatch batch : batchRepository.findAll()) {
            map.put(batch.getBatchNumber(), batch);
        }
        return map;
    }

    /** A request's own schedule / site if an admin set one, otherwise its batch's. */
    public static Schedule scheduleFor(ReliefRequest request, Map<Integer, ReliefBatch> batches) {
        ReliefBatch batch = batches.get(request.batchOrFirst());
        LocalDate date = request.getScheduleDate() != null ? request.getScheduleDate()
                : batch == null ? null : batch.getDistributionDate();
        LocalTime time = request.getScheduleTime() != null ? request.getScheduleTime()
                : batch == null ? null : batch.getScheduleTime();
        String site = request.getSite() != null && !request.getSite().isBlank() ? request.getSite()
                : batch == null ? null : batch.getLocation();
        return new Schedule(date, time, site);
    }

    /* ------------------------------------------------------------------ helpers */

    /** New unique reference number for a batch: batch 2 -> "02-48213-2026". */
    public String newReferenceNumber(int batchNumber) {
        String reference;
        do {
            reference = String.format("%02d-%05d-%04d", batchNumber, random.nextInt(100000), Year.now().getValue());
        } while (requestRepository.existsByReferenceNumber(reference));
        return reference;
    }

    /** "PETER JASARENO" -> "Peter Jasareno", "maria o'neil-cruz" -> "Maria O'Neil-Cruz". */
    public static String toNameCase(String name) {
        if (name == null) return null;
        String lower = name.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
        StringBuilder out = new StringBuilder(lower.length());
        boolean startOfWord = true;
        for (int i = 0; i < lower.length(); ) {
            int codePoint = lower.codePointAt(i);
            if (startOfWord && Character.isLetter(codePoint)) {
                out.appendCodePoint(Character.toTitleCase(codePoint));
                startOfWord = false;
            } else {
                out.appendCodePoint(codePoint);
                startOfWord = codePoint == ' ' || codePoint == '-' || codePoint == '\'' || codePoint == '.';
            }
            i += Character.charCount(codePoint);
        }
        return out.toString();
    }
}
