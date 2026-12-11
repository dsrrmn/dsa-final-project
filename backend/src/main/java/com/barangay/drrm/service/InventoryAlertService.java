package com.barangay.drrm.service;

import com.barangay.drrm.catalog.ProductPool;
import com.barangay.drrm.model.InventoryAlert;
import com.barangay.drrm.model.InventoryAlertType;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemStatus;
import com.barangay.drrm.repository.InventoryAlertRepository;
import com.barangay.drrm.repository.InventoryItemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Raises inventory alerts for the mayor and hands them to the {@link AlertNotifier}.
 *
 * Every check compares the inventory with the open alerts:
 *  - a product with no usable stock, or at / below its low stock threshold, gets one stock-level alert
 *    (Out of stock, Restock needed or Low stock; same rules as the dashboard);
 *  - a supply with expired stock, or expiring within drrm.alerts.expiring-days, gets an expiry alert;
 *  - an open alert whose condition no longer holds (restocked, archived, used up) is resolved.
 * An alert is raised once while its condition lasts, so the mayor is not told again on every check.
 */
@Service
@Transactional
public class InventoryAlertService {

    private static final Logger log = LoggerFactory.getLogger(InventoryAlertService.class);

    private final InventoryAlertRepository alertRepository;
    private final InventoryItemRepository itemRepository;
    private final AlertNotifier notifier;
    private final boolean enabled;
    private final String recipient;
    private final int expiringDays;

    public InventoryAlertService(InventoryAlertRepository alertRepository,
                                 InventoryItemRepository itemRepository,
                                 AlertNotifier notifier,
                                 @Value("${drrm.alerts.enabled:true}") boolean enabled,
                                 @Value("${drrm.alerts.recipient:Mayor}") String recipient,
                                 @Value("${drrm.alerts.expiring-days:30}") int expiringDays) {
        this.alertRepository = alertRepository;
        this.itemRepository = itemRepository;
        this.notifier = notifier;
        this.enabled = enabled;
        this.recipient = recipient;
        this.expiringDays = expiringDays;
    }

    /** Result of one check, for the API and the log. */
    public record CheckResult(int raised, int resolved, int sent, int open) {}

    /** Scheduled check; the interval is drrm.alerts.check-interval-ms (default 5 minutes). */
    @Scheduled(fixedDelayString = "${drrm.alerts.check-interval-ms:300000}", initialDelay = 60_000L)
    public void scheduledCheck() {
        if (!enabled) return;
        try {
            CheckResult result = checkNow();
            if (result.raised() > 0 || result.resolved() > 0) {
                log.info("Inventory alert check: {} raised, {} resolved, {} sent, {} open",
                        result.raised(), result.resolved(), result.sent(), result.open());
            }
        } catch (RuntimeException e) {
            log.warn("Inventory alert check failed: {}", e.getMessage());
        }
    }

    /** Runs a check now: raises new alerts, resolves cleared ones and sends what is unsent. */
    public CheckResult checkNow() {
        Map<String, InventoryAlert> wanted = currentConditions();

        Map<String, InventoryAlert> open = new LinkedHashMap<>();
        for (InventoryAlert alert : alertRepository.findAllByResolvedAtIsNullOrderByCreatedAtDesc()) {
            open.putIfAbsent(keyOf(alert.getAlertType(), alert.getSubjectKey()), alert);
        }

        OffsetDateTime now = OffsetDateTime.now();
        int resolved = 0;
        for (Map.Entry<String, InventoryAlert> entry : open.entrySet()) {
            if (!wanted.containsKey(entry.getKey())) {
                entry.getValue().setResolvedAt(now);
                alertRepository.save(entry.getValue());
                resolved++;
            }
        }

        int raised = 0;
        for (Map.Entry<String, InventoryAlert> entry : wanted.entrySet()) {
            if (!open.containsKey(entry.getKey())) {
                alertRepository.save(entry.getValue());
                raised++;
            }
        }

        int sent = sendUnsent();
        int stillOpen = alertRepository.findAllByResolvedAtIsNullOrderByCreatedAtDesc().size();
        return new CheckResult(raised, resolved, sent, stillOpen);
    }

    @Transactional(readOnly = true)
    public List<InventoryAlert> getAlerts(boolean includeResolved) {
        return includeResolved
                ? alertRepository.findAllByOrderByCreatedAtDesc()
                : alertRepository.findAllByResolvedAtIsNullOrderByCreatedAtDesc();
    }

    /** Marks an alert as seen by the mayor or an admin. */
    public InventoryAlert acknowledge(Long id) {
        InventoryAlert alert = alertRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Alert not found with ID: " + id));
        if (alert.getAcknowledgedAt() == null) {
            alert.setAcknowledgedAt(OffsetDateTime.now());
            alert = alertRepository.save(alert);
        }
        return alert;
    }

    /** The alerts the inventory calls for right now, keyed by type and subject. */
    private Map<String, InventoryAlert> currentConditions() {
        Map<String, List<InventoryItem>> products = new LinkedHashMap<>();
        List<InventoryItem> items = itemRepository.findAllByDeletedFalse();
        for (InventoryItem item : items) {
            products.computeIfAbsent(ProductPool.keyOf(item), key -> new ArrayList<>()).add(item);
        }

        Map<String, InventoryAlert> wanted = new LinkedHashMap<>();

        // Stock level, per product (all its supplies and brands), same rules as the dashboard.
        for (Map.Entry<String, List<InventoryItem>> product : products.entrySet()) {
            List<InventoryItem> rows = product.getValue();
            InventoryItem first = rows.get(0);
            int total = rows.stream().mapToInt(InventoryItem::getUsableQuantity).sum();
            Integer threshold = first.getLowStockThreshold();
            InventoryAlertType type = switch (InventoryItem.productStatus(total, threshold)) {
                case OUT_OF_STOCK -> InventoryAlertType.OUT_OF_STOCK;
                case RESTOCK_NEEDED -> InventoryAlertType.RESTOCK_NEEDED;
                case LOW_STOCK -> InventoryAlertType.LOW_STOCK;
                default -> null;
            };
            if (type == null) continue;
            String name = ProductPool.labelOf(first);
            String message = type == InventoryAlertType.OUT_OF_STOCK
                    ? name + " is out of stock. Please arrange a new supply."
                    : name + " is down to " + total + " " + first.getUnit() + " (threshold " + threshold + "). Please arrange a restock.";
            put(wanted, newAlert(type, "product:" + product.getKey(), name, first, total, message));
        }

        // Expiry, per supply row.
        LocalDate today = LocalDate.now();
        LocalDate cutoff = today.plusDays(expiringDays);
        for (InventoryItem item : items) {
            LocalDate expires = item.getExpirationDate();
            String name = item.getDisplayName() != null ? item.getDisplayName() : item.getName();
            int quantity = item.getQuantity() == null ? 0 : item.getQuantity();
            if (quantity <= 0) continue;
            if (item.getStatus() == ItemStatus.EXPIRED) {
                put(wanted, newAlert(InventoryAlertType.EXPIRED, "item:" + item.getId(), name, item, quantity,
                        name + " has " + quantity + " " + item.getUnit() + " of expired stock"
                                + (expires != null ? " (expired " + expires + ")" : "") + ". Please remove it from distribution."));
            } else if (expires != null && expires.isAfter(today) && !expires.isAfter(cutoff)) {
                put(wanted, newAlert(InventoryAlertType.EXPIRING_SOON, "item:" + item.getId(), name, item, quantity,
                        name + " (" + quantity + " " + item.getUnit() + ") expires on " + expires + ". Please distribute it first."));
            }
        }
        return wanted;
    }

    private InventoryAlert newAlert(InventoryAlertType type, String subjectKey, String name, InventoryItem item,
                                    int quantity, String message) {
        InventoryAlert alert = new InventoryAlert();
        alert.setAlertType(type);
        alert.setSubjectKey(subjectKey);
        alert.setSubjectName(name);
        alert.setItemId(item.getId());
        alert.setQuantity(quantity);
        alert.setUnit(item.getUnit());
        alert.setMessage(message);
        alert.setRecipient(recipient);
        return alert;
    }

    private static void put(Map<String, InventoryAlert> wanted, InventoryAlert alert) {
        wanted.putIfAbsent(keyOf(alert.getAlertType(), alert.getSubjectKey()), alert);
    }

    private static String keyOf(InventoryAlertType type, String subjectKey) {
        return type + "|" + subjectKey;
    }

    /** Hands unsent open alerts to the notifier; failures stay unsent and are retried on the next check. */
    private int sendUnsent() {
        int sent = 0;
        for (InventoryAlert alert : alertRepository.findAllByResolvedAtIsNullAndSentAtIsNullOrderByCreatedAtAsc()) {
            boolean delivered;
            try {
                delivered = notifier.send(alert);
            } catch (RuntimeException e) {
                log.warn("Could not send inventory alert {}: {}", alert.getId(), e.getMessage());
                delivered = false;
            }
            if (delivered) {
                alert.setSentAt(OffsetDateTime.now());
                alertRepository.save(alert);
                sent++;
            }
        }
        return sent;
    }
}
