package com.barangay.drrm.service;

import com.barangay.drrm.model.DonationItem;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.StockTransaction;
import com.barangay.drrm.model.TransactionType;
import com.barangay.drrm.repository.DonationItemLinkRepository;
import com.barangay.drrm.repository.InventoryItemRepository;
import com.barangay.drrm.repository.StockTransactionRepository;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Keeps sponsor donations and Inventory > Items in step, both ways.
 *
 * Sponsors -> Inventory: every sponsor item must be an existing Inventory item (matched by name).
 * Raising a sponsor's quantity adds the difference to Inventory; lowering or removing it takes it away.
 *
 * Inventory -> Sponsors: when stock is adjusted in Inventory, the sponsor rows linked to that item follow:
 * a decrease is taken from the sponsors (largest donation first, never below 0); an increase goes to the
 * sponsor only when exactly one sponsor gives that item (with several, we can't tell whose stock it is).
 */
@Service
public class SponsorInventorySync {

    /** Written as the Log's source for changes made from Manage Sponsors. */
    public static final String SOURCE = "SPONSORS";
    private static final int MAX_SPONSOR_QUANTITY = 1_000_000;

    private final InventoryItemRepository inventoryRepository;
    private final DonationItemLinkRepository donationRepository;
    private final StockTransactionRepository transactionRepository;
    private final InventoryService inventoryService;

    public SponsorInventorySync(InventoryItemRepository inventoryRepository,
                                DonationItemLinkRepository donationRepository,
                                StockTransactionRepository transactionRepository,
                                InventoryService inventoryService) {
        this.inventoryRepository = inventoryRepository;
        this.donationRepository = donationRepository;
        this.transactionRepository = transactionRepository;
        this.inventoryService = inventoryService;
    }

    /** An Inventory item shown in the sponsor editor's suggestions. */
    /** category: the sponsor category a donation of this item gets (FOOD, BEVERAGES, ...). */
    public record InventoryOption(Long id, String name, String unit, int quantity, String category) {
    }

    /**
     * Stock changes one sponsor edit will make, per Inventory item id.
     * Uses a HashMap so several rows of the same item add up into one change.
     */
    public static final class Plan {
        private final Map<Long, Integer> deltas = new LinkedHashMap<>();
        private final Map<Long, List<String>> notes = new HashMap<>();

        public void add(Long inventoryItemId, int delta, String note) {
            if (inventoryItemId == null || delta == 0) return;
            deltas.merge(inventoryItemId, delta, Integer::sum);
            notes.computeIfAbsent(inventoryItemId, k -> new ArrayList<>()).add(note);
        }

        public Map<Long, Integer> deltas() {
            return deltas;
        }
    }

    /** Lower-case, single-spaced name used to match sponsor items with Inventory items. */
    public static String key(String name) {
        return name == null ? "" : name.trim().replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
    }

    @Transactional(readOnly = true)
    public List<InventoryOption> options() {
        return inventoryRepository.findAll().stream()
                .sorted(Comparator.comparing(InventoryItem::getName, String.CASE_INSENSITIVE_ORDER))
                .map(i -> new InventoryOption(i.getId(), i.getName(), i.getUnit(),
                        i.getQuantity() == null ? 0 : i.getQuantity(), SponsorCategories.fromInventory(i)))
                .toList();
    }

    /** All Inventory items by matching name (HashMap: O(1) lookup per sponsor item). */
    @Transactional(readOnly = true)
    public Map<String, InventoryItem> inventoryByName() {
        Map<String, InventoryItem> map = new HashMap<>();
        for (InventoryItem item : inventoryRepository.findAll()) map.putIfAbsent(key(item.getName()), item);
        return map;
    }

    /**
     * Problems with a plan: Inventory item id -> message, for items that would go below 0
     * (their stock was already used, for example in bundles).
     */
    @Transactional(readOnly = true)
    public Map<Long, String> problems(Plan plan) {
        Map<Long, String> found = new LinkedHashMap<>();
        plan.deltas().forEach((id, delta) -> {
            InventoryItem item = inventoryRepository.findById(id).orElse(null);
            if (item == null) {
                found.put(id, "This item was removed from Inventory. Add it again in Inventory > Items first.");
                return;
            }
            int have = item.getQuantity() == null ? 0 : item.getQuantity();
            if (have + delta < 0) {
                found.put(id, "Inventory only has " + have + " " + item.getUnit() + " of " + item.getName()
                        + " left (the rest was already used), so it can't go down by " + (-delta) + ".");
            }
        });
        return found;
    }

    /** Applies a checked plan to Inventory and writes each change to the Inventory Log. */
    @Transactional
    public void apply(String sponsorName, Plan plan) {
        plan.deltas().forEach((id, delta) -> {
            InventoryItem item = inventoryRepository.findById(id).orElseThrow();
            int before = item.getQuantity() == null ? 0 : item.getQuantity();
            int after = before + delta;
            item.setQuantity(after);
            InventoryItem saved = inventoryRepository.save(item);

            StockTransaction tx = new StockTransaction(
                    saved.getId(),
                    saved.getSku(),
                    saved.getName(),
                    null,
                    null,
                    delta > 0 ? TransactionType.ADD_STOCK : TransactionType.REMOVE_STOCK,
                    delta,
                    before,
                    after,
                    SOURCE,
                    "Sponsor " + sponsorName + ": " + String.join("; ", plan.notes.getOrDefault(id, List.of()))
            );
            inventoryService.enqueueTransaction(transactionRepository.save(tx));
            inventoryService.refreshSearchTrie(saved);
        });
    }

    /* ----------------------------------------------------------- Inventory -> Sponsors */

    @EventListener
    @Transactional
    public void onInventoryAdjusted(InventoryStockEvents.Adjusted event) {
        if (event.delta() == 0) return;
        List<DonationItem> rows = new ArrayList<>(donationRepository.findByInventoryItemId(event.itemId()));
        if (rows.isEmpty()) return;

        if (event.delta() > 0) {
            if (rows.size() != 1) return; // several sponsors give this item: we can't tell whose stock was added
            DonationItem row = rows.get(0);
            row.setQuantity(Math.min(MAX_SPONSOR_QUANTITY, qty(row) + event.delta()));
        } else {
            int remaining = -event.delta();
            rows.sort(Comparator.comparingInt(SponsorInventorySync::qty).reversed()); // largest donation first
            for (DonationItem row : rows) {
                if (remaining == 0) break;
                int take = Math.min(qty(row), remaining);
                row.setQuantity(qty(row) - take);
                remaining -= take;
            }
        }
        donationRepository.saveAll(rows);
    }

    @EventListener
    @Transactional
    public void onInventoryDeleted(InventoryStockEvents.Deleted event) {
        List<DonationItem> rows = donationRepository.findByInventoryItemId(event.itemId());
        rows.forEach(row -> row.setInventoryItemId(null)); // the editor will ask to add it to Inventory again
        donationRepository.saveAll(rows);
    }

    private static int qty(DonationItem row) {
        return row.getQuantity() == null ? 0 : row.getQuantity();
    }
}
