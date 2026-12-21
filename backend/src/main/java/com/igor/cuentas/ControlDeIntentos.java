package com.igor.cuentas;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.atomic.AtomicInteger;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;

import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Límites de intentos de login (RNF-SEG-04): por cuenta y por dirección IP.
 *
 * <p>El intento se suma ANTES de comprobar la contraseña y se borra si era correcta.
 * Al revés, muchas peticiones simultáneas alcanzarían a probar más de 5 contraseñas.
 *
 * <p>Lo que está en memoria se pierde al reiniciar y no se comparte entre servidores.
 * Hoy hay uno solo; el bloqueo de las cuentas reales sí queda en la base de datos.
 */
@Component
class ControlDeIntentos {

    static final int MAXIMO_POR_IP = 20;

    private final UsuarioRepository usuarios;

    /**
     * Los correos sin cuenta también se bloquean: si no, bastaría fallar 5 veces
     * para saber cuáles están registrados.
     */
    private final Cache<String, Intentos> sinCuenta = Caffeine.newBuilder()
            .maximumSize(10_000).expireAfterWrite(Duration.ofHours(24)).build();

    private final Cache<String, AtomicInteger> porIp = Caffeine.newBuilder()
            .maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(1)).build();

    ControlDeIntentos(UsuarioRepository usuarios) {
        this.usuarios = usuarios;
    }

    /** @param cuenta vacía si el correo no está registrado */
    record Intento(Optional<Usuario> cuenta, Intentos intentos) {
    }

    /** Máximo de peticiones por minuto desde una misma IP, acierten o no. */
    void contarIp(String ip) {
        if (porIp.get(ip, nueva -> new AtomicInteger()).incrementAndGet() > MAXIMO_POR_IP) {
            throw Rechazos.demasiadosIntentos();
        }
    }

    /** Suma un intento a ese correo, o lo rechaza si está bloqueado. */
    @Transactional
    public Intento sumar(String correo) {
        Instant ahora = Instant.now();
        Optional<Usuario> cuenta = usuarios.apartarPorCorreo(correo);
        if (cuenta.isPresent()) {
            Usuario usuario = cuenta.get();
            usuario.setIntentos(siguiente(usuario.getIntentos(), ahora));
            return new Intento(cuenta, usuario.getIntentos());
        }
        Intentos intentos = sinCuenta.asMap().compute(correo,
                (clave, previos) -> siguiente(previos == null ? Intentos.NINGUNO : previos, ahora));
        return new Intento(cuenta, intentos);
    }

    @Transactional
    public void olvidar(Long usuarioId) {
        usuarios.findById(usuarioId).ifPresent(usuario -> usuario.setIntentos(Intentos.NINGUNO));
    }

    private static Intentos siguiente(Intentos previos, Instant ahora) {
        if (previos.bloqueado(ahora)) {
            throw Rechazos.cuentaBloqueada(previos.bloqueadoHasta());
        }
        return previos.sumar(ahora);
    }
}
