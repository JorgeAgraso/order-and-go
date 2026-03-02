package com.cifpvillaaguimes.orderandgo.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configuración de CORS para permitir peticiones desde Ionic
 * 
 * CORS (Cross-Origin Resource Sharing) es necesario porque:
 * - Ionic en desarrollo corre en http://localhost:8100
 * - Spring Boot corre en http://localhost:8080
 * - Por seguridad, los navegadores bloquean peticiones entre diferentes orígenes
 * - Esta configuración permite que Ionic pueda hacer peticiones a la API
 */
@Configuration
public class CorsConfig {

    @Value("${cors.allowed.origins:http://localhost:8100}")
    private String allowedOrigins;

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")  // Permite CORS en todos los endpoints
                    .allowedOrigins(allowedOrigins.split(","))  // Orígenes permitidos
                    .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")  // Métodos HTTP
                    .allowedHeaders("*")  // Permite todos los headers
                    .allowCredentials(true)  // Permite cookies y JWT
                    .maxAge(3600);  // Cache de preflight requests (1 hora)
            }
        };
    }
}