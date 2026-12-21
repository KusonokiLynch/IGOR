package com.igor.cuentas;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.time.Instant;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class IntentosTest {

    private static final Instant AHORA = Instant.parse("2026-01-01T12:00:00Z");

    @Test
    @DisplayName("el quinto intento seguido bloquea 15 minutos, no antes")
    void bloqueaAlQuinto() {
        Intentos cuatro = Intentos.NINGUNO;
        for (int i = 0; i < 4; i++) {
            cuatro = cuatro.sumar(AHORA);
        }
        assertThat(cuatro.bloqueado(AHORA)).isFalse();

        Intentos cinco = cuatro.sumar(AHORA);
        assertThat(cinco.bloqueadoHasta()).isEqualTo(AHORA.plus(Duration.ofMinutes(15)));
        assertThat(cinco.bloqueado(AHORA.plusSeconds(15 * 60 - 1))).isTrue();
        assertThat(cinco.bloqueado(AHORA.plusSeconds(15 * 60))).isFalse();
    }

    @Test
    @DisplayName("cuando el bloqueo pasa, el siguiente fallo cuenta como el primero")
    void vuelveAEmpezar() {
        Intentos vencido = new Intentos((short) 5, AHORA.minusSeconds(1));
        assertThat(vencido.sumar(AHORA)).isEqualTo(new Intentos((short) 1, null));
    }
}
