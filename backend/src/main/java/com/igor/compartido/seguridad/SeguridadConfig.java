package com.igor.compartido.seguridad;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;

/**
 * Seguridad base de la API (T-10.3).
 *
 * <ul>
 *   <li>Sesión con cookie (RNF-SEG-06): el front y la API comparten dominio gracias al
 *       reenvío de /api en Vercel (ADR 0004), así que no hace falta CORS.</li>
 *   <li>CSRF activo: la API deja el token en la cookie XSRF-TOKEN y el front lo
 *       devuelve en la cabecera X-XSRF-TOKEN en cada POST, PUT, PATCH o DELETE.</li>
 *   <li>Todo exige sesión salvo lo público de abajo (RNF-SEG-01). El permiso por rol
 *       se pone en cada endpoint con {@code @PreAuthorize}.</li>
 * </ul>
 */
@Configuration
@EnableMethodSecurity
class SeguridadConfig {

    @Bean
    SecurityFilterChain api(HttpSecurity http, RespuestasDeSeguridad respuestas) throws Exception {
        return http
                .authorizeHttpRequests(peticiones -> peticiones
                        .requestMatchers(HttpMethod.GET, "/api/salud", "/api/csrf").permitAll()
                        // Solo existe en el perfil dev (springdoc está apagado en producción).
                        .requestMatchers(HttpMethod.GET, "/api/docs", "/api/docs/**").permitAll()
                        // A /error llega Spring cuando algo falla fuera de un controlador.
                        .requestMatchers("/error").permitAll()
                        .anyRequest().authenticated())
                .csrf(csrf -> csrf
                        .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                        .csrfTokenRequestHandler(new CsrfParaSpa()))
                .exceptionHandling(errores -> errores
                        .authenticationEntryPoint(respuestas)
                        .accessDeniedHandler(respuestas))
                // El login será un endpoint JSON propio (HU de E1), no los formularios de Spring.
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)
                .build();
    }

    /** BCrypt por defecto (RNF-SEG-03); el prefijo {bcrypt} permite cambiar de algoritmo sin romper los hashes viejos. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}
