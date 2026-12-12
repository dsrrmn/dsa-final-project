package com.barangay.drrm.dsa;

import com.barangay.drrm.model.BundleItem;
import com.barangay.drrm.model.InventoryItem;
import java.util.List;
import java.time.LocalDate;
import java.util.function.Function;
import java.util.function.ToIntFunction;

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

    /** Uses each recipe item's own unexpired stock. */
    public static BottleneckResult calculate(List<BundleItem> recipeItems) {
        return calculate(recipeItems, recipe -> ownUsableStock(recipe.getItem()), recipe -> recipe.getItem().getName());
    }

    /**
     * Greedy bottleneck over the recipe, with the available stock of each line supplied by the caller
     * (e.g. the unexpired stock of every brand in the line's product pool).
     *
     * @param available unexpired stock for a recipe line
     * @param label     name to report for the bottleneck line
     */
    public static BottleneckResult calculate(List<BundleItem> recipeItems, ToIntFunction<BundleItem> available,
                                             Function<BundleItem, String> label) {
        if (recipeItems == null || recipeItems.isEmpty()) {
            return new BottleneckResult(0, null, "No recipe items defined", 0, 0);
        }

        int minKits = Integer.MAX_VALUE;
        BundleItem bottleneck = null;
        int bottleneckAvailable = 0;

        for (BundleItem recipe : recipeItems) {
            if (recipe.getItem() == null) continue;
            int required = recipe.getQuantityRequired() != null && recipe.getQuantityRequired() > 0 ? recipe.getQuantityRequired() : 1;
            int stock = Math.max(0, available.applyAsInt(recipe));
            int possible = stock / required;
            if (possible < minKits) {
                minKits = possible;
                bottleneck = recipe;
                bottleneckAvailable = stock;
            }
        }

        if (bottleneck == null) {
            return new BottleneckResult(0, null, "Unknown", 0, 0);
        }

        return new BottleneckResult(
                Math.max(0, minKits),
                bottleneck.getItem().getId(),
                label.apply(bottleneck),
                bottleneckAvailable,
                bottleneck.getQuantityRequired()
        );
    }

    private static int ownUsableStock(InventoryItem item) {
        if (item == null) return 0;
        int available = item.getQuantity() != null ? item.getQuantity() : 0;
        if (item.getStockLots() != null && !item.getStockLots().isEmpty()) {
            available = item.getStockLots().stream()
                    .filter(lot -> lot.getQuantity() != null && lot.getQuantity() > 0)
                    .filter(lot -> lot.getExpirationDate() == null || lot.getExpirationDate().isAfter(LocalDate.now()))
                    .mapToInt(lot -> lot.getQuantity()).sum();
        }
        return available;
    }
}
