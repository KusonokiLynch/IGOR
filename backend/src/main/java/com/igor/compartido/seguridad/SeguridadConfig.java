package com.igor.compartido.seguridad;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;

/**
 * Seguridad base de la API (T-10.3).
 *
 * <ul>
 *   <li>Sesión con cookie (RNF-SEG-06): el front y la API comparten dominio gracias al
 *       reenvío de /api en Vercel (ADR 0004), así que no hace falta CORS.</li>
 *   <li>CSRF activo con la configuración por defecto de Spring: el token vive en la
 *       sesión del servidor, el front lo pide a /api/csrf y lo manda en la cabecera
 *       X-CSRF-TOKEN en cada POST, PUT, PATCH o DELETE. No va en una cookie legible
 *       por JavaScript.</li>
 *   <li>Todo exige sesión salvo lo público de abajo (RNF-SEG-01). El permiso por rol
 *       se pone en cada endpoint con {@code @PreAuthorize}.</li>
 * </ul>
 */
@Configuration
@EnableMethodSecurity
class SeguridadConfig {

    @Bean
    SecurityFilterChain api(HttpSecurity http, RespuestasDeSeguridad respuestas, CsrfTokenRepository csrf)
            throws Exception {
        return http
                .csrf(proteccion -> proteccion.csrfTokenRepository(csrf))
                .authorizeHttpRequests(peticiones -> peticiones
                        .requestMatchers(HttpMethod.GET, "/api/salud", "/api/csrf").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/sesion").permitAll()
                        // Solo existe en el perfil dev (springdoc está apagado en producción).
                        .requestMatchers(HttpMethod.GET, "/api/docs", "/api/docs/**").permitAll()
                        // A /error llega Spring cuando algo falla fuera de un controlador.
                        .requestMatchers("/error").permitAll()
                        .anyRequest().authenticated())
                .exceptionHandling(errores -> errores
                        .authenticationEntryPoint(respuestas)
                        .accessDeniedHandler(respuestas))
                // Cerrar sesión (HU-1.3): Spring la invalida en el servidor y responde 204.
                .logout(salida -> salida
                        .logoutRequestMatcher(PathPatternRequestMatcher.withDefaults()
                                .matcher(HttpMethod.DELETE, "/api/sesion"))
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
                // Iniciar sesión es un endpoint JSON propio (SesionController), no los formularios de Spring.
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .build();
    }

    /** El token CSRF vive en la sesión del servidor. Es un bean porque también se cambia al iniciar sesión. */
    @Bean
    CsrfTokenRepository csrfTokenRepository() {
        return new HttpSessionCsrfTokenRepository();
    }

    /** BCrypt por defecto (RNF-SEG-03); el prefijo {bcrypt} permite cambiar de algoritmo sin romper los hashes viejos. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}
