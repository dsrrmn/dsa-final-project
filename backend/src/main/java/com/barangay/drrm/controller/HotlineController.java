package com.barangay.drrm.controller;

import com.barangay.drrm.service.HotlineService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/hotlines")
public class HotlineController {

    private final HotlineService service;

    public HotlineController(HotlineService service) {
        this.service = service;
    }

    @GetMapping
    public List<HotlineService.Hotline> byAgency(@RequestParam(defaultValue = "police") String agency) {
        return service.getByAgency(agency);
    }

    @GetMapping("/search")
    public List<HotlineService.Hotline> search(@RequestParam String q) {
        return service.search(q);
    }
}