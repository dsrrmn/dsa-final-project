package com.barangay.drrm.weather;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.concurrent.atomic.AtomicReference;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import tools.jackson.databind.JsonNode;

/**
 * Retrieves live conditions and a five-day forecast from OpenWeather, plus each day's maximum UV index
 * from Open-Meteo (OpenWeather's free forecast has no UV data).
 */
@Service
public class WeatherService {

    private static final Logger log = LoggerFactory.getLogger(WeatherService.class);
    private static final String CURRENT_URL = "https://api.openweathermap.org/data/2.5/weather";
    private static final String FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";
    private static final String OPEN_METEO_FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
    private static final long MANUAL_REFRESH_COOLDOWN_SECONDS = 300L;
    private final RestClient restClient = RestClient.create();
    private final AtomicReference<WeatherReport> latestReport = new AtomicReference<>();
    private long lastManualRefreshAttemptEpoch;

    @Value("${drrm.weather.api-key:}")
    private String apiKey;

    @Value("${drrm.weather.latitude:13.2934}")
    private double latitude;

    @Value("${drrm.weather.longitude:123.7919}")
    private double longitude;

    @Value("${drrm.weather.display-name:Bacacay, Albay}")
    private String displayName;

    /** Open-Meteo daily UV maximum; free, no API key. */
    @Value("${drrm.weather.uv-url:https://api.open-meteo.com/v1/forecast?latitude=13.2934&longitude=123.7919&daily=uv_index_max&timezone=Asia%2FSingapore}")
    private String uvUrl;

    @EventListener(ApplicationReadyEvent.class)
    public void loadOnStartup() {
        refreshWeather();
    }

    public WeatherReport getLatestReport() {
        return latestReport.get();
    }

    public synchronized boolean refreshWeather() {
        if (apiKey != null && !apiKey.isBlank()) {
            try {
                JsonNode current = get(buildRequest(CURRENT_URL));
                JsonNode forecast = get(buildRequest(FORECAST_URL));
                WeatherReport report = withUvIndex(mapResponse(current, forecast));
                latestReport.set(report);
                log.info("Weather report refreshed successfully for {} using OpenWeather.", report.location());
                return true;
            } catch (Exception exception) {
                log.warn("OpenWeather refresh failed ({}); trying Open-Meteo fallback.",
                        exception.getClass().getSimpleName());
            }
        } else {
            log.warn("OpenWeather is not configured; using keyless Open-Meteo fallback.");
        }

        try {
            WeatherReport fallback = mapOpenMeteoResponse(get(buildOpenMeteoRequest()));
            latestReport.set(fallback);
            log.info("Weather report refreshed successfully for {} using Open-Meteo.", fallback.location());
            return true;
        } catch (Exception exception) {
            log.warn("Open-Meteo fallback refresh failed ({}); retaining the most recent successful snapshot.",
                    exception.getClass().getSimpleName());
            return false;
        }
    }

    /** Fetch a fresh report for the UI while limiting public refresh requests to once per five minutes. */
    public synchronized ManualRefreshResult refreshWeatherOnDemand() {
        long now = Instant.now().getEpochSecond();
        long retryAfter = MANUAL_REFRESH_COOLDOWN_SECONDS - (now - lastManualRefreshAttemptEpoch);
        if (lastManualRefreshAttemptEpoch > 0 && retryAfter > 0) {
            return new ManualRefreshResult(false, retryAfter);
        }

        lastManualRefreshAttemptEpoch = now;
        return new ManualRefreshResult(refreshWeather(), 0);
    }

    public record ManualRefreshResult(boolean refreshed, long retryAfterSeconds) {}

    /** Retry missing data every five minutes; otherwise refresh after three hours. */
    @Scheduled(fixedDelay = 300_000L, initialDelay = 300_000L)
    public void refreshWeatherPeriodically() {
        WeatherReport report = latestReport.get();
        long lastSuccess = report == null ? 0 : report.fetchedAtEpoch();
        long now = Instant.now().getEpochSecond();
        if (lastSuccess == 0 || now - lastSuccess >= 10_800L) {
            refreshWeather();
        }
    }

    private URI buildRequest(String endpoint) {
        return UriComponentsBuilder.fromUriString(endpoint)
                .queryParam("lat", latitude)
                .queryParam("lon", longitude)
                .queryParam("appid", apiKey)
                .queryParam("units", "metric")
                .build()
                .encode()
                .toUri();
    }

    private JsonNode get(URI requestUri) {
        JsonNode response = restClient.get().uri(requestUri).retrieve().body(JsonNode.class);
        if (response == null) {
            throw new IllegalStateException("OpenWeather returned an empty response.");
        }
        return response;
    }

    private WeatherReport mapResponse(JsonNode currentResponse, JsonNode forecastResponse) {
        JsonNode current = currentResponse.path("main");
        JsonNode forecastEntries = forecastResponse.path("list");
        if (!currentResponse.path("dt").canConvertToLong()
                || !forecastEntries.isArray() || forecastEntries.isEmpty()) {
            throw new IllegalStateException("OpenWeather returned an incomplete forecast.");
        }

        long observedAt = currentResponse.path("dt").asLong();
        int offset = forecastResponse.path("city").path("timezone").asInt(0);
        LocalDate localToday = localDate(observedAt, offset);
        double currentTemperature = number(current, "temp", 0);
        JsonNode currentWeather = currentResponse.path("weather").path(0);
        TreeMap<LocalDate, List<JsonNode>> entriesByDate = new TreeMap<>();
        for (JsonNode entry : forecastEntries) {
            if (!entry.path("dt").canConvertToLong()) continue;
            LocalDate date = localDate(entry.path("dt").asLong(), offset);
            entriesByDate.computeIfAbsent(date, ignored -> new ArrayList<>()).add(entry);
        }

        List<WeatherReport.Daily> days = new ArrayList<>();
        for (Map.Entry<LocalDate, List<JsonNode>> day : entriesByDate.entrySet()) {
            WeatherReport.Daily mappedDay = mapDay(day.getKey(), day.getValue(), offset);
            if (day.getKey().equals(localToday)) {
                mappedDay = new WeatherReport.Daily(
                        mappedDay.dateEpoch(),
                        Math.max(mappedDay.highC(), currentTemperature),
                        Math.min(mappedDay.lowC(), currentTemperature),
                        mappedDay.rainChancePercent(),
                        mappedDay.uvIndex(),
                        currentWeather.path("description").asText(mappedDay.description()),
                        currentWeather.path("id").asInt(mappedDay.weatherId()));
            }
            days.add(mappedDay);
            if (days.size() == 5) break;
        }
        if (days.size() < 5) {
            throw new IllegalStateException("OpenWeather returned fewer than five forecast days.");
        }

        WeatherReport.Daily today = days.stream()
                .filter(day -> localDate(day.dateEpoch(), offset).equals(localToday))
                .findFirst()
                .orElse(days.get(0));
        WeatherReport.Current conditions = new WeatherReport.Current(
                observedAt,
                currentTemperature,
                number(current, "feels_like", currentTemperature),
                number(currentResponse.path("wind"), "speed", 0) * 3.6,
                current.path("humidity").asInt(0),
                number(currentResponse.path("rain"), "1h", number(currentResponse.path("rain"), "3h", 0)),
                currentWeather.path("description").asText("Weather unavailable"),
                currentWeather.path("id").asInt(804));

        return new WeatherReport(
                displayName,
                offset,
                Instant.now().getEpochSecond(),
                conditions,
                today,
                days);
    }

    /** Fills each day's UV index from Open-Meteo. If that call fails, the report keeps its null UV values. */
    private WeatherReport withUvIndex(WeatherReport report) {
        Map<LocalDate, Double> uvByDate = fetchUvByDate();
        if (uvByDate.isEmpty()) {
            return report;
        }
        int offset = report.timezoneOffsetSeconds();
        List<WeatherReport.Daily> forecast = report.forecast().stream()
                .map(day -> withUv(day, uvByDate.get(localDate(day.dateEpoch(), offset))))
                .toList();
        WeatherReport.Daily today = withUv(report.today(), uvByDate.get(localDate(report.today().dateEpoch(), offset)));
        return new WeatherReport(report.location(), offset, report.fetchedAtEpoch(), report.current(), today, forecast);
    }

    private static WeatherReport.Daily withUv(WeatherReport.Daily day, Double uvIndex) {
        if (uvIndex == null) {
            return day;
        }
        return new WeatherReport.Daily(day.dateEpoch(), day.highC(), day.lowC(), day.rainChancePercent(),
                uvIndex, day.description(), day.weatherId());
    }

    /** Open-Meteo's daily.time ("2026-12-09") paired with daily.uv_index_max. Empty when the call fails. */
    private Map<LocalDate, Double> fetchUvByDate() {
        Map<LocalDate, Double> uvByDate = new HashMap<>();
        try {
            JsonNode daily = get(URI.create(uvUrl)).path("daily");
            JsonNode dates = daily.path("time");
            JsonNode values = daily.path("uv_index_max");
            for (int i = 0; i < dates.size() && i < values.size(); i++) {
                if (values.get(i).isNumber()) {
                    uvByDate.put(LocalDate.parse(dates.get(i).asText()), values.get(i).asDouble());
                }
            }
        } catch (Exception exception) {
            log.warn("Open-Meteo UV index refresh failed ({}); UV stays unavailable.",
                    exception.getClass().getSimpleName());
        }
        return uvByDate;
    }

    private WeatherReport.Daily mapDay(LocalDate date, List<JsonNode> entries, int offset) {
        double high = entries.stream().mapToDouble(entry -> number(entry.path("main"), "temp", 0)).max().orElse(0);
        double low = entries.stream().mapToDouble(entry -> number(entry.path("main"), "temp", 0)).min().orElse(0);
        JsonNode peakRainPeriod = entries.stream()
                .max((left, right) -> Double.compare(number(left, "pop", 0), number(right, "pop", 0)))
                .orElse(entries.get(0));
        JsonNode weather = peakRainPeriod.path("weather").path(0);
        long dateEpoch = date.atStartOfDay().toEpochSecond(ZoneOffset.UTC) - offset;
        return new WeatherReport.Daily(
                dateEpoch,
                high,
                low,
                (int) Math.round(number(peakRainPeriod, "pop", 0) * 100),
                null,
                weather.path("description").asText("Weather unavailable"),
                weather.path("id").asInt(804));
    }

    private int conditionFrequency(List<JsonNode> entries, int weatherId) {
        return (int) entries.stream()
                .filter(entry -> weatherId(entry) == weatherId)
                .count();
    }

    private int weatherId(JsonNode entry) {
        return entry.path("weather").path(0).path("id").asInt(804);
    }

    private int distanceFromNoon(JsonNode entry, int offset) {
        if (!entry.path("dt").canConvertToLong()) return 24;
        int localHour = Instant.ofEpochSecond(entry.path("dt").asLong() + offset)
                .atZone(ZoneOffset.UTC)
                .getHour();
        return Math.abs(localHour - 12);
    }

    private LocalDate localDate(long epoch, int offsetSeconds) {
        return Instant.ofEpochSecond(epoch + offsetSeconds).atZone(ZoneOffset.UTC).toLocalDate();
    }

    private URI buildOpenMeteoRequest() {
        return UriComponentsBuilder.fromUriString(OPEN_METEO_FORECAST_URL)
                .queryParam("latitude", latitude)
                .queryParam("longitude", longitude)
                .queryParam("current", "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,rain,precipitation,weather_code")
                .queryParam("daily", "temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,weather_code")
                .queryParam("wind_speed_unit", "kmh")
                .queryParam("precipitation_unit", "mm")
                .queryParam("timeformat", "unixtime")
                .queryParam("timezone", "Asia/Singapore")
                .queryParam("forecast_days", 5)
                .build()
                .encode()
                .toUri();
    }

    /** Maps keyless Open-Meteo current and 5-day daily JSON into {@link WeatherReport}. */
    WeatherReport mapOpenMeteoResponse(JsonNode root) {
        JsonNode current = root.path("current");
        JsonNode daily = root.path("daily");
        JsonNode dailyTimes = daily.path("time");
        if (!current.path("time").canConvertToLong() || !dailyTimes.isArray() || dailyTimes.isEmpty()) {
            throw new IllegalStateException("Open-Meteo returned an incomplete forecast.");
        }

        int offset = root.path("utc_offset_seconds").asInt(28_800);
        long observedAt = current.path("time").asLong();
        int currentWmo = current.path("weather_code").asInt(3);
        double tempC = number(current, "temperature_2m", 0);
        double feelsLikeC = number(current, "apparent_temperature", tempC);
        double windKph = number(current, "wind_speed_10m", 0);
        int humidity = current.path("relative_humidity_2m").asInt(0);
        double rainfallMm = current.path("rain").isNumber()
                ? current.path("rain").asDouble()
                : number(current, "precipitation", 0);

        WeatherReport.Current conditions = new WeatherReport.Current(
                observedAt,
                tempC,
                feelsLikeC,
                windKph,
                humidity,
                rainfallMm,
                wmoDescription(currentWmo),
                wmoToOpenWeatherId(currentWmo));

        JsonNode highs = daily.path("temperature_2m_max");
        JsonNode lows = daily.path("temperature_2m_min");
        JsonNode rainChances = daily.path("precipitation_probability_max");
        JsonNode uvs = daily.path("uv_index_max");
        JsonNode codes = daily.path("weather_code");

        List<WeatherReport.Daily> days = new ArrayList<>();
        int count = Math.min(5, dailyTimes.size());
        for (int i = 0; i < count; i++) {
            long dateEpoch = dailyTimes.get(i).asLong();
            double high = numberAt(highs, i, tempC);
            double low = numberAt(lows, i, tempC);
            if (i == 0) {
                high = Math.max(high, tempC);
                low = Math.min(low, tempC);
            }
            int rainChance = (int) Math.round(numberAt(rainChances, i, 0));
            Double uv = uvs.get(i) != null && uvs.get(i).isNumber() ? uvs.get(i).asDouble() : null;
            int dayWmo = (codes.get(i) != null && codes.get(i).isNumber()) ? codes.get(i).asInt() : currentWmo;
            days.add(new WeatherReport.Daily(
                    dateEpoch,
                    high,
                    low,
                    rainChance,
                    uv,
                    i == 0 ? conditions.description() : wmoDescription(dayWmo),
                    i == 0 ? conditions.weatherId() : wmoToOpenWeatherId(dayWmo)));
        }
        if (days.isEmpty()) {
            throw new IllegalStateException("Open-Meteo returned no daily forecast entries.");
        }

        return new WeatherReport(
                displayName,
                offset,
                Instant.now().getEpochSecond(),
                conditions,
                days.get(0),
                days);
    }

    private static double numberAt(JsonNode array, int index, double fallback) {
        JsonNode node = array.get(index);
        return node != null && node.isNumber() ? node.asDouble() : fallback;
    }

    private static int wmoToOpenWeatherId(int wmoCode) {
        return switch (wmoCode) {
            case 0 -> 800;
            case 1 -> 801;
            case 2 -> 802;
            case 3 -> 804;
            case 45, 48 -> 741;
            case 51, 53, 55, 56, 57 -> 300;
            case 61, 66 -> 500;
            case 63 -> 501;
            case 65, 67 -> 502;
            case 80 -> 520;
            case 81 -> 521;
            case 82 -> 522;
            case 95, 96, 99 -> 211;
            default -> 804;
        };
    }

    private static String wmoDescription(int wmoCode) {
        return switch (wmoCode) {
            case 0 -> "clear sky";
            case 1 -> "mainly clear";
            case 2 -> "partly cloudy";
            case 3 -> "overcast clouds";
            case 45, 48 -> "fog";
            case 51, 56 -> "light drizzle";
            case 53 -> "drizzle";
            case 55, 57 -> "heavy drizzle";
            case 61, 66 -> "light rain";
            case 63 -> "moderate rain";
            case 65, 67 -> "heavy rain";
            case 80 -> "light rain showers";
            case 81 -> "rain showers";
            case 82 -> "heavy rain showers";
            case 95, 96, 99 -> "thunderstorm";
            default -> "cloudy";
        };
    }

    private double number(JsonNode object, String field, double fallback) {
        JsonNode value = object.path(field);
        return value.isNumber() ? value.asDouble() : fallback;
    }
}
