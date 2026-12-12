package com.barangay.drrm.controller;

import com.barangay.drrm.service.EvacuationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/evacuation")
public class EvacuationController {

    private final EvacuationService service;

    public EvacuationController(EvacuationService service) {
        this.service = service;
    }

    @GetMapping("/centers")
    public List<EvacuationService.RoutedCenter> centers(
            @RequestParam(defaultValue = "13.29648") double lat,
            @RequestParam(defaultValue = "123.79367") double lng) {
        return service.routeCenters(lat, lng);
    }
}