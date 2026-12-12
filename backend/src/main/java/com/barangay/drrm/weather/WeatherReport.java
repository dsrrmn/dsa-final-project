package com.barangay.drrm.weather;

import java.util.List;

/** Public weather snapshot served to the weather report popup. */
public record WeatherReport(
        String location,
        int timezoneOffsetSeconds,
        long fetchedAtEpoch,
        Current current,
        Daily today,
        List<Daily> forecast) {

    public record Current(
            long observedAtEpoch,
            double temperatureC,
            double feelsLikeC,
            double windKph,
            int humidityPercent,
            double rainfallMm,
            String description,
            int weatherId) {
    }

    public record Daily(
            long dateEpoch,
            double highC,
            double lowC,
            int rainChancePercent,
            Double uvIndex,
            String description,
            int weatherId) {
    }
}
