package com.barangay.drrm.config;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Which websites may call /api from the browser: local dev (any port, since Vite moves to 5174+
 * when 5173 is taken), the Railway-hosted frontend (*.up.railway.app), and any extra origins
 * listed in CORS_ALLOWED_ORIGINS, e.g. a custom domain: https://sinag.example.com
 */
@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Value("${drrm.cors.allowed-origins:}")
    private String extraOrigins;

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        List<String> origins = new ArrayList<>(List.of(
                "http://localhost:*", "http://127.0.0.1:*", "https://*.up.railway.app"));
        Arrays.stream(extraOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .forEach(origins::add);

        registry.addMapping("/api/**")
                .allowedOriginPatterns(origins.toArray(String[]::new))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
