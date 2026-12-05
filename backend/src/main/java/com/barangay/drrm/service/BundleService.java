package com.barangay.drrm.service;

import com.barangay.drrm.dsa.AuditCircularQueue;
import com.barangay.drrm.dsa.BundleBottleneckCalculator;
import com.barangay.drrm.dto.BundleCreateRequest;
import com.barangay.drrm.model.Bundle;
import com.barangay.drrm.model.BundleItem;
import com.barangay.drrm.model.InventoryItem;
import com.barangay.drrm.model.StockTransaction;
import com.barangay.drrm.model.TransactionType;
import com.barangay.drrm.repository.BundleItemRepository;
import com.barangay.drrm.repository.BundleRepository;
import com.barangay.drrm.repository.InventoryItemRepository;
import com.barangay.drrm.repository.StockTransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class BundleService {

    private final BundleRepository bundleRepository;
    private final BundleItemRepository bundleItemRepository;
    private final InventoryItemRepository inventoryItemRepository;
    private final StockTransactionRepository transactionRepository;

    public BundleService(BundleRepository bundleRepository,
                         BundleItemRepository bundleItemRepository,
                         InventoryItemRepository inventoryItemRepository,
                         StockTransactionRepository transactionRepository) {
        this.bundleRepository = bundleRepository;
        this.bundleItemRepository = bundleItemRepository;
        this.inventoryItemRepository = inventoryItemRepository;
        this.transactionRepository = transactionRepository;
    }

    public Bundle createBundle(BundleCreateRequest request) {
        if (request.getBundleCode() == null || request.getBundleCode().isBlank()) {
            throw new IllegalArgumentException("Bundle code cannot be empty");
        }
        if (bundleRepository.existsByBundleCode(request.getBundleCode().trim())) {
            throw new IllegalArgumentException("Bundle code already exists: " + request.getBundleCode());
        }

        Bundle bundle = new Bundle(request.getBundleCode().trim(), request.getName(), request.getDescription());
        Bundle saved = bundleRepository.save(bundle);

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            for (BundleCreateRequest.BundleItemRequest itemReq : request.getItems()) {
                InventoryItem item = inventoryItemRepository.findById(itemReq.getItemId())
                        .orElseThrow(() -> new IllegalArgumentException("Component item not found with ID: " + itemReq.getItemId()));

                BundleItem bundleItem = new BundleItem(saved, item, itemReq.getQuantityRequired());
                saved.addItem(bundleItem);
            }
            saved = bundleRepository.save(saved);
        }

        return saved;
    }

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getAllBundlesWithCalculations() {
        List<Bundle> bundles = bundleRepository.findAll();
        List<Map<String, Object>> results = new ArrayList<>();

        for (Bundle bundle : bundles) {
            Map<String, Object> map = new HashMap<>();
            map.put("id", bundle.getId());
            map.put("bundleCode", bundle.getBundleCode());
            map.put("name", bundle.getName());
            map.put("description", bundle.getDescription());
            map.put("createdAt", bundle.getCreatedAt());

            // Run DSA Bottleneck Algorithm
            BundleBottleneckCalculator.BottleneckResult calculation =
                    BundleBottleneckCalculator.calculate(bundle.getItems());

            map.put("maxProducibleKits", calculation.getMaxProducibleKits());
            map.put("bottleneckItemId", calculation.getBottleneckItemId());
            map.put("bottleneckItemName", calculation.getBottleneckItemName());
            map.put("bottleneckAvailable", calculation.getAvailableQuantity());
            map.put("bottleneckRequiredPerKit", calculation.getRequiredPerKit());
            map.put("recipeItems", bundle.getItems());

            results.add(map);
        }

        return results;
    }

    public Map<String, Object> assembleKits(Long bundleId, int kitsToAssemble) {
        if (kitsToAssemble <= 0) {
            throw new IllegalArgumentException("Kits to assemble must be greater than zero");
        }

        Bundle bundle = bundleRepository.findById(bundleId)
                .orElseThrow(() -> new IllegalArgumentException("Bundle not found with ID: " + bundleId));

        // Validate stock availability
        for (BundleItem bi : bundle.getItems()) {
            InventoryItem item = bi.getItem();
            int requiredTotal = bi.getQuantityRequired() * kitsToAssemble;
            if (item.getQuantity() < requiredTotal) {
                throw new IllegalStateException("Insufficient stock for item '" + item.getName() +
                        "'. Required: " + requiredTotal + ", Available: " + item.getQuantity());
            }
        }

        // Deduct component stock atomically and log transactions
        for (BundleItem bi : bundle.getItems()) {
            InventoryItem item = bi.getItem();
            int deduction = bi.getQuantityRequired() * kitsToAssemble;
            int prev = item.getQuantity();
            int updated = prev - deduction;

            item.setQuantity(updated);
            inventoryItemRepository.save(item);

            StockTransaction tx = new StockTransaction(
                    item.getId(),
                    item.getSku(),
                    item.getName(),
                    bundle.getId(),
                    bundle.getName(),
                    TransactionType.KIT_ASSEMBLY,
                    -deduction,
                    prev,
                    updated,
                    "KIT_ASSEMBLY",
                    "Deducted components to assemble " + kitsToAssemble + " package(s) of " + bundle.getName()
            );
            transactionRepository.save(tx);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("bundleId", bundle.getId());
        response.put("bundleName", bundle.getName());
        response.put("kitsAssembled", kitsToAssemble);
        response.put("status", "SUCCESS");

        return response;
    }
}
