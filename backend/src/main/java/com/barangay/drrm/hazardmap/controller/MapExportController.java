package com.barangay.drrm.hazardmap.controller;

import com.barangay.drrm.hazardmap.model.HazardMapEnums.HazardType;
import com.barangay.drrm.hazardmap.model.HazardMapEnums.ZoneType;
import com.barangay.drrm.hazardmap.service.MapExportService;
import com.barangay.drrm.hazardmap.service.MapExportService.ExportResult;
import com.barangay.drrm.hazardmap.service.MapExportService.Format;
import org.springframework.http.CacheControl;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * Handles the HTTP requests for Subfeature 2: offline downloadable hazard map (static PNG or PDF).
 * (Controller = HTTP requests; the core logic is in MapExportService.)
 *
 * <p>Parameters (all optional):
 * <ul>
 *   <li>{@code format}: png (default) or pdf</li>
 *   <li>{@code bbox}: minLng,minLat,maxLng,maxLat, the part of the map to draw (the current view)</li>
 *   <li>{@code types}: SAFE, DANGER or SAFE,DANGER (default both)</li>
 *   <li>{@code hazardType}: draw only danger zones of this hazard</li>
 *   <li>{@code width}: pixels, 1000 to 3000 (default 1600)</li>
 *   <li>{@code includeEvacuationCenters}: default true</li>
 * </ul>
 */
@RestController
@RequestMapping("/api/hazard-map/export")
public class MapExportController {

    private final MapExportService mapExportService;

    public MapExportController(MapExportService mapExportService) {
        this.mapExportService = mapExportService;
    }

    @GetMapping("/map")
    public ResponseEntity<byte[]> exportMap(
            @RequestParam(name = "format", required = false) String format,
            @RequestParam(name = "bbox", required = false) String bbox,
            @RequestParam(name = "types", required = false) List<ZoneType> types,
            @RequestParam(name = "hazardType", required = false) HazardType hazardType,
            @RequestParam(name = "width", required = false) Integer width,
            @RequestParam(name = "includeEvacuationCenters", defaultValue = "true") boolean includeEvacuationCenters) {

        ExportResult result = mapExportService.export(
                Format.parse(format),
                types,
                hazardType,
                MapExportService.parseBbox(bbox),
                width,
                includeEvacuationCenters);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(result.contentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(result.fileName()).build().toString())
                .cacheControl(CacheControl.noStore())
                .body(result.bytes());
    }
}
