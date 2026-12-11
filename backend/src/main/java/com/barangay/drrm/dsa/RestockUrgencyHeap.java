package com.barangay.drrm.dsa;

import com.barangay.drrm.catalog.ProductPool;
import com.barangay.drrm.model.InventoryItem;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.PriorityQueue;

/**
 * Max-Heap prioritizing products with the highest restocking deficit
 * (urgencyScore = lowStockThreshold - unexpired product total).
 *
 * <p>Each supply is its own catalogue row, so the caller passes one row per product; the row's
 * productUsableStock holds the product's unexpired total across all its supplies.
 */
public class RestockUrgencyHeap {

    public static class RestockAlert {
        private final InventoryItem item;
        private final int urgencyScore;
        private final String productName;
        private final int productStock;

        public RestockAlert(InventoryItem item, int urgencyScore) {
            this.item = item;
            this.urgencyScore = urgencyScore;
            this.productName = ProductPool.labelOf(item);
            this.productStock = available(item);
        }

        /** A row of the product (its first supply). */
        public InventoryItem getItem() {
            return item;
        }

        public int getUrgencyScore() {
            return urgencyScore;
        }

        /** Brand- and supplier-free product name, e.g. "Corned Beef Regular 150 g (can)". */
        public String getProductName() {
            return productName;
        }

        /** Unexpired stock of the whole product, in base units. */
        public int getProductStock() {
            return productStock;
        }
    }

    /** @param productRows one active row per product */
    public static List<RestockAlert> getRestockQueue(List<InventoryItem> productRows) {
        PriorityQueue<RestockAlert> maxHeap = new PriorityQueue<>(
                Comparator.comparingInt(RestockAlert::getUrgencyScore).reversed()
                        .thenComparing(RestockAlert::getProductName, String.CASE_INSENSITIVE_ORDER)
        );

        for (InventoryItem item : productRows) {
            if (item.isDeleted()) continue;
            int threshold = item.getLowStockThreshold() != null ? item.getLowStockThreshold() : 0;
            int qty = available(item);
            int deficit = threshold - qty;
            if (deficit >= 0 || qty <= 0) {
                maxHeap.offer(new RestockAlert(item, Math.max(0, deficit)));
            }
        }

        List<RestockAlert> ordered = new ArrayList<>(maxHeap.size());
        while (!maxHeap.isEmpty()) {
            ordered.add(maxHeap.poll());
        }
        return ordered;
    }

    private static int available(InventoryItem item) {
        if (item.getProductUsableStock() != null) return item.getProductUsableStock();
        return item.getUsableQuantity();
    }
}
