package com.igor.compartido.seguridad;

import java.io.IOException;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.igor.compartido.web.Problemas;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.stereotype.Component;

/**
 * Los rechazos de seguridad ocurren en los filtros, antes de llegar a un controlador,
 * así que no pasan por el manejador global de errores. Aquí se responden con el
 * mismo formato Problem Details.
 */
@Component
class RespuestasDeSeguridad implements AuthenticationEntryPoint, AccessDeniedHandler {

    private final ObjectMapper json;

    RespuestasDeSeguridad(ObjectMapper json) {
        this.json = json;
    }

    /** Sin sesión: 401. */
    @Override
    public void commence(HttpServletRequest peticion, HttpServletResponse respuesta,
            AuthenticationException error) throws IOException {
        escribir(respuesta, Problemas.sinSesion());
    }

    /** Con sesión pero sin permiso, o sin token CSRF: 403. */
    @Override
    public void handle(HttpServletRequest peticion, HttpServletResponse respuesta,
            AccessDeniedException error) throws IOException {
        escribir(respuesta, error instanceof CsrfException ? Problemas.csrfInvalido() : Problemas.sinPermiso());
    }

    private void escribir(HttpServletResponse respuesta, ProblemDetail problema) throws IOException {
        respuesta.setStatus(problema.getStatus());
        respuesta.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        respuesta.setCharacterEncoding("UTF-8");
        json.writeValue(respuesta.getOutputStream(), problema);
    }

}
