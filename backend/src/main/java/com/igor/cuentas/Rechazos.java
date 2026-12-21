package com.igor.cuentas;

import java.time.Instant;

import com.igor.compartido.web.Problemas;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.ErrorResponseException;

/**
 * Por qué no se pudo iniciar sesión. El front decide qué mostrar según {@code codigo}
 * (frontend/src/api/tipos.ts), no según el texto.
 */
final class Rechazos {

    private Rechazos() {
    }

    /** La misma respuesta si el correo no existe, la contraseña está mal o la cuenta está sin activar. */
    static ErrorResponseException credenciales() {
        return con("CREDENCIALES", Problemas.crear(HttpStatus.UNAUTHORIZED, "No pudiste entrar",
                "Correo o contraseña incorrectos."));
    }

    /** Solo se responde con la contraseña correcta: si no, revelaría que la cuenta existe. */
    static ErrorResponseException cuentaDesactivada() {
        return con("CUENTA_DESACTIVADA", Problemas.crear(HttpStatus.FORBIDDEN, "Cuenta desactivada",
                "Tu cuenta está desactivada. Habla con el Director de tu agencia."));
    }

    static ErrorResponseException cuentaBloqueada(Instant hasta) {
        ProblemDetail problema = Problemas.crear(HttpStatus.LOCKED, "Cuenta bloqueada",
                "Fallaste 5 veces seguidas. Espera 15 minutos para intentarlo de nuevo.");
        problema.setProperty("bloqueadaHasta", hasta);
        return con("CUENTA_BLOQUEADA", problema);
    }

    static ErrorResponseException demasiadosIntentos() {
        return con("DEMASIADOS_INTENTOS", Problemas.crear(HttpStatus.TOO_MANY_REQUESTS, "Demasiados intentos",
                "Hay demasiados intentos desde tu red. Espera un minuto e inténtalo de nuevo."));
    }

    private static ErrorResponseException con(String codigo, ProblemDetail problema) {
        problema.setProperty("codigo", codigo);
        return new ErrorResponseException(HttpStatus.valueOf(problema.getStatus()), problema, null);
    }
}
