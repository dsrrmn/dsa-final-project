package com.barangay.drrm.weather;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final WeatherService weatherService;

    @Value("${drrm.weather.cron-secret:}")
    private String cronSecret;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping
    public ResponseEntity<WeatherReport> getWeather() {
        WeatherReport report = weatherService.getLatestReport();
        if (report == null) {
            throw new ResponseStatusException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "Weather data is not available. Check the backend connection and OpenWeather API key.");
        }
        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(report);
    }

    /** Public UI trigger. The service applies a five-minute cooldown to protect the OpenWeather quota. */
    @PostMapping("/refresh-now")
    public ResponseEntity<?> refreshNow() {
        WeatherService.ManualRefreshResult result = weatherService.refreshWeatherOnDemand();
        if (result.retryAfterSeconds() > 0) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .header("Retry-After", Long.toString(result.retryAfterSeconds()))
                    .body(Map.of(
                            "message", "Please wait before requesting another OpenWeather refresh.",
                            "retryAfterSeconds", result.retryAfterSeconds()));
        }
        if (!result.refreshed()) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY)
                    .body(Map.of("message", "OpenWeather could not refresh the report. The last successful forecast is still available."));
        }

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(weatherService.getLatestReport());
    }

    /** Protected trigger endpoint for cron-job.org when the backend is publicly hosted. */
    @PostMapping("/refresh")
    public ResponseEntity<Void> refreshFromCron(
            @RequestHeader(name = "X-Cron-Secret", required = false) String providedSecret) {
        if (cronSecret == null || cronSecret.isBlank()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Cron refresh is not configured.");
        }
        if (providedSecret == null || !MessageDigest.isEqual(
                cronSecret.getBytes(StandardCharsets.UTF_8),
                providedSecret.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid cron secret.");
        }

        if (!weatherService.refreshWeather()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_GATEWAY,
                    "Weather refresh failed. Check the backend connection, OpenWeather API key, and logs.");
        }
        return ResponseEntity.accepted().build();
    }
}
