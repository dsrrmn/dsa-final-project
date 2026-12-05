package com.barangay.drrm.dsa;

import com.barangay.drrm.model.BundleItem;
import com.barangay.drrm.model.InventoryItem;
import java.util.List;

/**
 * Greedy Algorithm to compute the maximum number of emergency bundles/kits
 * that can be assembled based on current stockpile quantities.
 *
 * Formula: maxKits = min ( stock_i / required_i ) for all items in kit.
 * Also pinpoints the exact limiting bottleneck ingredient holding back production.
 */
public class BundleBottleneckCalculator {

    public static class BottleneckResult {
        private final int maxProducibleKits;
        private final Long bottleneckItemId;
        private final String bottleneckItemName;
        private final int availableQuantity;
        private final int requiredPerKit;

        public BottleneckResult(int maxProducibleKits, Long bottleneckItemId, String bottleneckItemName,
                                int availableQuantity, int requiredPerKit) {
            this.maxProducibleKits = maxProducibleKits;
            this.bottleneckItemId = bottleneckItemId;
            this.bottleneckItemName = bottleneckItemName;
            this.availableQuantity = availableQuantity;
            this.requiredPerKit = requiredPerKit;
        }

        public int getMaxProducibleKits() {
            return maxProducibleKits;
        }

        public Long getBottleneckItemId() {
            return bottleneckItemId;
        }

        public String getBottleneckItemName() {
            return bottleneckItemName;
        }

        public int getAvailableQuantity() {
            return availableQuantity;
        }

        public int getRequiredPerKit() {
            return requiredPerKit;
        }
    }

    public static BottleneckResult calculate(List<BundleItem> recipeItems) {
        if (recipeItems == null || recipeItems.isEmpty()) {
            return new BottleneckResult(0, null, "No recipe items defined", 0, 0);
        }

        int minKits = Integer.MAX_VALUE;
        BundleItem bottleneck = null;

        for (BundleItem recipe : recipeItems) {
            InventoryItem item = recipe.getItem();
            int required = recipe.getQuantityRequired() != null ? recipe.getQuantityRequired() : 1;
            int available = (item != null && item.getQuantity() != null) ? item.getQuantity() : 0;

            int possible = available / required;
            if (possible < minKits) {
                minKits = possible;
                bottleneck = recipe;
            }
        }

        if (bottleneck == null || bottleneck.getItem() == null) {
            return new BottleneckResult(0, null, "Unknown", 0, 0);
        }

        return new BottleneckResult(
                Math.max(0, minKits),
                bottleneck.getItem().getId(),
                bottleneck.getItem().getName(),
                bottleneck.getItem().getQuantity() != null ? bottleneck.getItem().getQuantity() : 0,
                bottleneck.getQuantityRequired()
        );
    }
}
