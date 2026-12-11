package com.igor.compartido.seguridad;

import java.util.function.Supplier;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.CsrfTokenRequestHandler;
import org.springframework.security.web.csrf.XorCsrfTokenRequestAttributeHandler;
import org.springframework.util.StringUtils;

/**
 * CSRF para una SPA, según la guía de Spring Security.
 *
 * El front lee el token de la cookie XSRF-TOKEN y lo manda tal cual en la cabecera
 * X-XSRF-TOKEN. Spring, por defecto, espera una versión "enmascarada" del token
 * (protección contra BREACH), que solo tiene sentido en páginas generadas por el
 * servidor. Esta clase acepta el token plano cuando viene en la cabecera.
 */
final class CsrfParaSpa implements CsrfTokenRequestHandler {

    private final CsrfTokenRequestHandler plano = new CsrfTokenRequestAttributeHandler();
    private final CsrfTokenRequestHandler enmascarado = new XorCsrfTokenRequestAttributeHandler();

    @Override
    public void handle(HttpServletRequest peticion, HttpServletResponse respuesta, Supplier<CsrfToken> token) {
        enmascarado.handle(peticion, respuesta, token);
        // Cargar el token en cada petición hace que la cookie siempre esté disponible para el front.
        token.get();
    }

    @Override
    public String resolveCsrfTokenValue(HttpServletRequest peticion, CsrfToken token) {
        String cabecera = peticion.getHeader(token.getHeaderName());
        return (StringUtils.hasText(cabecera) ? plano : enmascarado).resolveCsrfTokenValue(peticion, token);
    }
}
