package com.barangay.drrm.controller;

import com.barangay.drrm.catalog.CategorySchema;
import com.barangay.drrm.repository.CategoryOptionRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Everything the Add/Edit item form needs to build itself.
 *
 * <pre>
 * {
 *   "categories": [{
 *     "value": "FOOD", "label": "Food",
 *     "chartGroup": "MAIN" | "OTHERS",       // dashboard chart only; filters list every category
 *     "requiresExpiration": true,
 *     "levels": [{ "depth": 1, "field": "SUBCATEGORY", "label": "Type", "parentDepth": 0 }, ...],
 *     "baseUnits": [{ "baseUnit": "can", "requires": ["CONTAINER", "CONTENT"],
 *                     "contentLabel": "Net weight per can", "contentUnits": ["g","kg"],
 *                     "containerTypes": ["box","case"] }, ...]
 *   }],
 *   "clothingSizes": ["XS", ...],
 *   "options": [{ "category": "FOOD", "depth": 2, "parentValue": "Canned Goods", "value": "Corned Beef" }, ...]
 * }
 * </pre>
 *
 * A level's dropdown lists the options with its category and depth whose parentValue equals the
 * value chosen at parentDepth ("" when parentDepth is 0). Level fields map to request fields:
 * SUBCATEGORY = subcategory, PRODUCT_TYPE = productType, VARIANT = productVariant, BRAND = brand.
 */
@RestController
@RequestMapping("/api/v1/inventory/category-options")
public class InventoryCategoryController {
    private final CategoryOptionRepository options;

    public InventoryCategoryController(CategoryOptionRepository options) { this.options = options; }

    @GetMapping
    public Map<String, Object> getOptions() {
        List<Map<String, Object>> categories = CategorySchema.all().stream().map(schema -> {
            Map<String, Object> category = new LinkedHashMap<>();
            category.put("value", schema.category().name());
            category.put("label", schema.category().getDisplayName());
            category.put("chartGroup", schema.category().getChartGroup().name());
            category.put("requiresExpiration", schema.category().requiresExpiration());
            category.put("levels", schema.levels());
            category.put("baseUnits", schema.baseUnits());
            return category;
        }).toList();

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("categories", categories);
        body.put("clothingSizes", CategorySchema.CLOTHING_SIZES);
        body.put("options", options.findAllByOrderByCategoryAscDepthAscParentValueAscValueAsc());
        return body;
    }
}
