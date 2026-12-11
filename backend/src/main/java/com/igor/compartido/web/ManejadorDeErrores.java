package com.igor.compartido.web;

import java.util.Map;
import java.util.TreeMap;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.NonNull;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/**
 * Manejador global de errores. La clase base ya convierte los errores típicos de
 * Spring MVC (404, 405, JSON mal formado...) en Problem Details; aquí se agregan
 * los de validación con el detalle por campo y un 500 que no filtra nada.
 */
@RestControllerAdvice
class ManejadorDeErrores extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(ManejadorDeErrores.class);

    /** 400 con un mensaje por campo, para que el formulario los muestre junto a cada casilla. */
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(@NonNull MethodArgumentNotValidException error,
            @NonNull HttpHeaders cabeceras, @NonNull HttpStatusCode estado, @NonNull WebRequest peticion) {
        ProblemDetail problema = Problemas.crear(HttpStatus.BAD_REQUEST, "Datos inválidos",
                "Revisa los campos marcados.");
        Map<String, String> errores = new TreeMap<>();
        for (FieldError campo : error.getBindingResult().getFieldErrors()) {
            errores.putIfAbsent(campo.getField(), campo.getDefaultMessage());
        }
        problema.setProperty("errores", errores);
        return ResponseEntity.badRequest().body(problema);
    }

    /** Un {@code @PreAuthorize} que no se cumple: 403, igual que en los filtros de seguridad. */
    @ExceptionHandler(AccessDeniedException.class)
    @ResponseStatus(HttpStatus.FORBIDDEN)
    ProblemDetail sinPermiso() {
        return Problemas.sinPermiso();
    }

    /** Cualquier otro error: se registra completo en el log y al cliente solo le llega un 500 genérico. */
    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    ProblemDetail inesperado(Exception error) {
        log.error("Error no controlado", error);
        return Problemas.errorInterno();
    }
}
