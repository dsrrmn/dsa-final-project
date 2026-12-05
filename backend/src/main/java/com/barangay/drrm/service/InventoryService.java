package com.barangay.drrm.service;

import com.barangay.drrm.dsa.AuditCircularQueue;
import com.barangay.drrm.dsa.ExpirationPriorityQueue;
import com.barangay.drrm.dsa.ItemSearchTrie;
import com.barangay.drrm.dto.DashboardSummaryResponse;
import com.barangay.drrm.dto.DispatchOrderRequest;
import com.barangay.drrm.dto.ItemCreateRequest;
import com.barangay.drrm.dto.ItemUpdateRequest;
import com.barangay.drrm.dto.StockAdjustmentRequest;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.ItemCategory;
import com.barangay.drrm.model.ItemStatus;
import com.barangay.drrm.model.StockTransaction;
import com.barangay.drrm.model.TransactionType;
import com.barangay.drrm.repository.InventoryItemRepository;
import com.barangay.drrm.repository.StockTransactionRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class InventoryService {

    private final InventoryItemRepository itemRepository;
    private final StockTransactionRepository transactionRepository;

    private final ItemSearchTrie searchTrie = new ItemSearchTrie();
    private final AuditCircularQueue recentTransactionsQueue = new AuditCircularQueue(50);

    public InventoryService(InventoryItemRepository itemRepository, StockTransactionRepository transactionRepository) {
        this.itemRepository = itemRepository;
        this.transactionRepository = transactionRepository;
    }

    @PostConstruct
    public void init() {
        // Warm up the Trie index from the database on startup
        List<InventoryItem> allItems = itemRepository.findAll();
        for (InventoryItem item : allItems) {
            searchTrie.insert(item.getName(), item);
            searchTrie.insert(item.getSku(), item);
        }

        // Warm up the in-memory circular queue with the latest 50 transactions
        List<StockTransaction> recent = transactionRepository.findTop50ByOrderByTimestampDesc();
        for (int i = recent.size() - 1; i >= 0; i--) {
            recentTransactionsQueue.enqueue(recent.get(i));
        }
    }

    public InventoryItem createItem(ItemCreateRequest request) {
        if (request.getSku() == null || request.getSku().isBlank()) {
            throw new IllegalArgumentException("Item SKU cannot be empty");
        }
        if (itemRepository.existsBySku(request.getSku().trim())) {
            throw new IllegalArgumentException("Item with SKU '" + request.getSku() + "' already exists");
        }

        InventoryItem item = new InventoryItem(
                request.getSku().trim(),
                request.getName(),
                request.getCategory(),
                request.getQuantity(),
                request.getUnit(),
                request.getLowStockThreshold(),
                request.getExpirationDate(),
                request.getSupplier()
        );

        InventoryItem saved = itemRepository.save(item);

        // Record initial stock transaction
        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                TransactionType.ADD_STOCK,
                saved.getQuantity(),
                0,
                saved.getQuantity(),
                "INVENTORY_INIT",
                "Registered new relief good into stockpile"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        // Update Trie
        searchTrie.insert(saved.getName(), saved);
        searchTrie.insert(saved.getSku(), saved);

        return saved;
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> getAllItems(ItemCategory category, ItemStatus status, String search) {
        if (search != null && !search.isBlank()) {
            return itemRepository.searchItems(search.trim());
        }
        if (category != null && status != null) {
            return itemRepository.findByCategory(category).stream()
                    .filter(i -> i.getStatus() == status)
                    .toList();
        }
        if (category != null) {
            return itemRepository.findByCategory(category);
        }
        if (status != null) {
            return itemRepository.findByStatus(status);
        }
        return itemRepository.findAll();
    }

    @Transactional(readOnly = true)
    public List<InventoryItem> searchWithTrie(String prefix) {
        return searchTrie.searchPrefix(prefix);
    }

    @Transactional(readOnly = true)
    public InventoryItem getItemById(Long id) {
        return itemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found with ID: " + id));
    }

    public InventoryItem updateItem(Long id, ItemUpdateRequest request) {
        InventoryItem item = getItemById(id);

        if (request.getName() != null && !request.getName().isBlank()) {
            item.setName(request.getName().trim());
        }
        if (request.getCategory() != null) {
            item.setCategory(request.getCategory());
        }
        if (request.getUnit() != null) {
            item.setUnit(request.getUnit());
        }
        if (request.getLowStockThreshold() != null) {
            item.setLowStockThreshold(request.getLowStockThreshold());
        }
        if (request.getExpirationDate() != null) {
            item.setExpirationDate(request.getExpirationDate());
        }
        if (request.getSupplier() != null) {
            item.setSupplier(request.getSupplier());
        }

        item.recalculateStatus();
        InventoryItem saved = itemRepository.save(item);

        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                TransactionType.UPDATE_DETAILS,
                0,
                saved.getQuantity(),
                saved.getQuantity(),
                "INVENTORY_ADMIN",
                "Updated item details / specifications"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        searchTrie.insert(saved.getName(), saved);

        return saved;
    }

    public InventoryItem adjustStock(Long id, StockAdjustmentRequest request) {
        InventoryItem item = getItemById(id);
        int adjustment = request.getAdjustmentQuantity() != null ? request.getAdjustmentQuantity() : 0;
        int prevQty = item.getQuantity();
        int newQty = prevQty + adjustment;

        if (newQty < 0) {
            throw new IllegalArgumentException("Stock cannot be negative. Current stock: " + prevQty + ", adjustment: " + adjustment);
        }

        item.setQuantity(newQty);
        InventoryItem saved = itemRepository.save(item);

        TransactionType type = request.getTransactionType() != null ? request.getTransactionType() :
                (adjustment >= 0 ? TransactionType.ADD_STOCK : TransactionType.MANUAL_ADJUSTMENT);

        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                type,
                adjustment,
                prevQty,
                newQty,
                request.getSourceSubsystem(),
                request.getRemarks()
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        return saved;
    }

    public void deleteItem(Long id) {
        InventoryItem item = getItemById(id);
        int prevQty = item.getQuantity();

        StockTransaction tx = new StockTransaction(
                item.getId(),
                item.getSku(),
                item.getName(),
                null,
                null,
                TransactionType.REMOVE_STOCK,
                -prevQty,
                prevQty,
                0,
                "INVENTORY_ADMIN",
                "Removed item from inventory registry"
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        itemRepository.delete(item);
    }

    /**
     * DSA Integration: Uses Min-Heap (ExpirationPriorityQueue) to retrieve
     * items closest to expiring (FEFO) within a designated cutoff window.
     */
    @Transactional(readOnly = true)
    public List<InventoryItem> getExpiringSoonUsingHeap(int days) {
        LocalDate cutoff = LocalDate.now().plusDays(days);
        List<InventoryItem> items = itemRepository.findExpiringSoon(cutoff);

        ExpirationPriorityQueue heap = new ExpirationPriorityQueue(items);
        return heap.toSortedList();
    }

    /**
     * Inter-subsystem integration: handles relief dispatch orders from the Relief Distribution team.
     */
    public InventoryItem dispatchReliefGoods(DispatchOrderRequest request) {
        InventoryItem item;
        if (request.getItemId() != null) {
            item = getItemById(request.getItemId());
        } else if (request.getSku() != null) {
            item = itemRepository.findBySku(request.getSku())
                    .orElseThrow(() -> new IllegalArgumentException("Item with SKU " + request.getSku() + " not found"));
        } else {
            throw new IllegalArgumentException("Either itemId or sku must be provided");
        }

        int qtyToDispatch = (request.getQuantity() != null) ? request.getQuantity() : 0;
        if (qtyToDispatch <= 0) {
            throw new IllegalArgumentException("Dispatch quantity must be greater than zero");
        }
        if (item.getQuantity() < qtyToDispatch) {
            throw new IllegalStateException("Insufficient stock for dispatch. Available: " + item.getQuantity() + ", requested: " + qtyToDispatch);
        }

        int prev = item.getQuantity();
        int updated = prev - qtyToDispatch;
        item.setQuantity(updated);
        InventoryItem saved = itemRepository.save(item);

        String remarks = "Dispatched to " + (request.getDestinationCenter() != null ? request.getDestinationCenter() : "Relief Operation");
        if (request.getRemarks() != null && !request.getRemarks().isBlank()) {
            remarks += " - " + request.getRemarks();
        }

        StockTransaction tx = new StockTransaction(
                saved.getId(),
                saved.getSku(),
                saved.getName(),
                null,
                null,
                TransactionType.RELIEF_DISPATCH,
                -qtyToDispatch,
                prev,
                updated,
                "RELIEF_GOODS_DISTRIBUTION",
                remarks
        );
        StockTransaction savedTx = transactionRepository.save(tx);
        recentTransactionsQueue.enqueue(savedTx);

        return saved;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getDashboardSummary() {
        DashboardSummaryResponse res = new DashboardSummaryResponse();
        res.setTotalItems(itemRepository.count());
        res.setTotalStockQuantity(itemRepository.sumTotalStockQuantity());
        res.setAvailableCount(itemRepository.countByStatus(ItemStatus.AVAILABLE));
        res.setLowStockCount(itemRepository.countByStatus(ItemStatus.LOW_STOCK));
        res.setRestockNeededCount(itemRepository.countByStatus(ItemStatus.RESTOCK_NEEDED));
        res.setOutOfStockCount(itemRepository.countByStatus(ItemStatus.OUT_OF_STOCK));
        res.setExpiredCount(itemRepository.countByStatus(ItemStatus.EXPIRED));

        LocalDate cutoff30Days = LocalDate.now().plusDays(30);
        res.setExpiringSoonCount(itemRepository.findExpiringSoon(cutoff30Days).size());

        return res;
    }

    @Transactional(readOnly = true)
    public List<StockTransaction> getRecentTransactions() {
        return recentTransactionsQueue.getRecentTransactions();
    }

    @Transactional(readOnly = true)
    public List<StockTransaction> getAllTransactions() {
        return transactionRepository.findAllByOrderByTimestampDesc();
    }

    @Transactional(readOnly = true)
    public String exportToCsv() {
        List<InventoryItem> items = itemRepository.findAll();
        StringBuilder sb = new StringBuilder();
        sb.append("ID,SKU,Name,Category,Quantity,Unit,Status,Threshold,ExpirationDate,Supplier\n");

        for (InventoryItem item : items) {
            sb.append(item.getId()).append(",")
              .append(escapeCsv(item.getSku())).append(",")
              .append(escapeCsv(item.getName())).append(",")
              .append(item.getCategory() != null ? item.getCategory().name() : "").append(",")
              .append(item.getQuantity()).append(",")
              .append(escapeCsv(item.getUnit())).append(",")
              .append(item.getStatus() != null ? item.getStatus().name() : "").append(",")
              .append(item.getLowStockThreshold()).append(",")
              .append(item.getExpirationDate() != null ? item.getExpirationDate().toString() : "").append(",")
              .append(escapeCsv(item.getSupplier())).append("\n");
        }

        return sb.toString();
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
