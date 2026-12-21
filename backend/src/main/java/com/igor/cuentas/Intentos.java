package com.igor.cuentas;

import java.time.Duration;
import java.time.Instant;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/**
 * Intentos fallidos seguidos y bloqueo que resulta (RNF-SEG-04).
 * Es inmutable: cada intento produce un valor nuevo.
 */
@Embeddable
record Intentos(
        @Column(name = "intentos_fallidos", nullable = false) short fallidos,
        @Column(name = "bloqueado_hasta") Instant bloqueadoHasta) {

    static final int MAXIMO = 5;
    static final Duration BLOQUEO = Duration.ofMinutes(15);
    static final Intentos NINGUNO = new Intentos((short) 0, null);

    boolean bloqueado(Instant ahora) {
        return bloqueadoHasta != null && ahora.isBefore(bloqueadoHasta);
    }

    /** Suma un intento. Si ya hubo un bloqueo y pasó, la cuenta empieza de nuevo. */
    Intentos sumar(Instant ahora) {
        int total = (bloqueadoHasta == null ? fallidos : 0) + 1;
        return new Intentos((short) total, total >= MAXIMO ? ahora.plus(BLOQUEO) : null);
    }
}
