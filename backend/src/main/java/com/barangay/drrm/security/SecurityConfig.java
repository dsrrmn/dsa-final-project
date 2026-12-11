package com.barangay.drrm.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import java.io.IOException;
import java.time.OffsetDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   JwtAuthenticationFilter jwtFilter,
                                                   ObjectMapper objectMapper) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((request, response, authException) ->
                                writeJsonError(response, objectMapper, HttpStatus.UNAUTHORIZED,
                                        "Authentication required. Please sign in."))
                        .accessDeniedHandler((request, response, accessDeniedException) ->
                                writeJsonError(response, objectMapper, HttpStatus.FORBIDDEN,
                                        "You do not have permission to access this resource.")))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()

                        // Authentication endpoints
                        .requestMatchers(HttpMethod.POST, "/api/auth/register", "/api/auth/login").permitAll()
                        .requestMatchers("/api/auth/me").authenticated()

                        // Authenticated user profile & family endpoints
                        .requestMatchers("/api/profile/**").authenticated()

                        // Admin & Mayor oversight read-only endpoints
                        .requestMatchers(HttpMethod.GET, "/api/admin/**").hasAnyRole("ADMIN", "MAYOR")
                        .requestMatchers(HttpMethod.GET, "/api/incidents/triage").hasAnyRole("ADMIN", "MAYOR")
                        .requestMatchers(HttpMethod.GET, "/api/v1/inventory/transactions/**", "/api/v1/inventory/export/**").hasAnyRole("ADMIN", "MAYOR")

                        // Admin-only endpoints & mutations
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/incidents/*/status").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/incidents/*/status").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/incidents/*").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/demographics/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/api/sponsors/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/sponsors/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/sponsors/**").hasRole("ADMIN")

                        // Inventory: public/citizen read-only summary/items/bundles, admin-only mutations
                        .requestMatchers(HttpMethod.POST, "/api/v1/inventory/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/v1/inventory/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PATCH, "/api/v1/inventory/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/v1/inventory/**").hasRole("ADMIN")

                        // Hazard map: public read, admin-only mutations
                        .requestMatchers(HttpMethod.POST, "/api/hazard-map/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/api/hazard-map/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE, "/api/hazard-map/**").hasRole("ADMIN")

                        // Public & citizen-accessible APIs + static SPA routes
                        .requestMatchers("/api/**").permitAll()
                        .anyRequest().permitAll())
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    private static void writeJsonError(HttpServletResponse response,
                                       ObjectMapper objectMapper,
                                       HttpStatus status,
                                       String message) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", OffsetDateTime.now().toString());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        objectMapper.writeValue(response.getWriter(), body);
    }
}
