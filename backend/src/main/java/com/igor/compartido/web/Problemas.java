package com.igor.compartido.web;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;

/**
 * Errores de la API en formato Problem Details (RFC 9457, RNF-FIA-01).
 * Los textos son para la persona que usa la app: nunca llevan detalles internos.
 */
public final class Problemas {

    private Problemas() {
    }

    public static ProblemDetail sinSesion() {
        return crear(HttpStatus.UNAUTHORIZED, "Sesión requerida", "Inicia sesión para continuar.");
    }

    public static ProblemDetail sinPermiso() {
        return crear(HttpStatus.FORBIDDEN, "Sin permiso", "No tienes permiso para hacer esto.");
    }

    public static ProblemDetail csrfInvalido() {
        return crear(HttpStatus.FORBIDDEN, "Token CSRF inválido",
                "Falta el token de seguridad o ya no es válido. Recarga la página e inténtalo de nuevo.");
    }

    public static ProblemDetail errorInterno() {
        return crear(HttpStatus.INTERNAL_SERVER_ERROR, "Error interno",
                "Algo salió mal de nuestro lado. Inténtalo de nuevo en un momento.");
    }

    public static ProblemDetail crear(HttpStatus estado, String titulo, String detalle) {
        ProblemDetail problema = ProblemDetail.forStatusAndDetail(estado, detalle);
        problema.setTitle(titulo);
        return problema;
    }
}
