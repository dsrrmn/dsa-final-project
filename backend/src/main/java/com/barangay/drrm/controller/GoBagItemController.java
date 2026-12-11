package com.barangay.drrm.controller;

import com.barangay.drrm.model.GoBagItem;
import com.barangay.drrm.service.GoBagItemService;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/go-bag")
public class GoBagItemController {

    private final GoBagItemService service;

    public GoBagItemController(GoBagItemService service) {
        this.service = service;
    }

    // GET /api/go-bag/items -> the checklist items, in display order
    @GetMapping("/items")
    public List<GoBagItem> getAllItems() {
        return service.getAllItems();
    }
}