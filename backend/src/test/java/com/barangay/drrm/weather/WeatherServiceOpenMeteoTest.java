package com.barangay.drrm.weather;

import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import static org.assertj.core.api.Assertions.assertThat;

class WeatherServiceOpenMeteoTest {

    private final ObjectMapper objectMapper = new ObjectMapper();

    @Test
    void mapsOpenMeteoCurrentAndFiveDayForecast() {
        WeatherService service = new WeatherService();
        ReflectionTestUtils.setField(service, "displayName", "Bacacay, Albay");

        String json = """
                {
                  "utc_offset_seconds": 28800,
                  "current": {
                    "time": 1765454400,
                    "temperature_2m": 28.4,
                    "apparent_temperature": 31.2,
                    "relative_humidity_2m": 82,
                    "wind_speed_10m": 18.6,
                    "rain": 2.4,
                    "precipitation": 2.4,
                    "weather_code": 61
                  },
                  "daily": {
                    "time": [1765411200, 1765497600, 1765584000, 1765670400, 1765756800],
                    "temperature_2m_max": [30.1, 31.0, 29.8, 30.5, 31.2],
                    "temperature_2m_min": [24.5, 24.8, 24.2, 24.9, 25.0],
                    "precipitation_probability_max": [75, 60, 40, 20, 15],
                    "uv_index_max": [6.5, 7.1, 5.8, 8.0, 8.2],
                    "weather_code": [61, 63, 2, 1, 0]
                  }
                }
                """;

        JsonNode root = objectMapper.readTree(json);
        WeatherReport report = service.mapOpenMeteoResponse(root);

        assertThat(report.location()).isEqualTo("Bacacay, Albay");
        assertThat(report.timezoneOffsetSeconds()).isEqualTo(28800);
        assertThat(report.current().temperatureC()).isEqualTo(28.4);
        assertThat(report.current().windKph()).isEqualTo(18.6);
        assertThat(report.current().rainfallMm()).isEqualTo(2.4);
        assertThat(report.current().description()).isEqualTo("light rain");
        assertThat(report.current().weatherId()).isEqualTo(500);
        assertThat(report.forecast()).hasSize(5);
        assertThat(report.today().uvIndex()).isEqualTo(6.5);
        assertThat(report.forecast().get(4).weatherId()).isEqualTo(800);
    }
}
