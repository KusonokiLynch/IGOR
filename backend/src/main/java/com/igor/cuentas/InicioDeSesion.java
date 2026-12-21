package com.igor.cuentas;

import java.util.Locale;
import java.util.UUID;

import com.igor.compartido.seguridad.UsuarioActual;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/** Comprueba el correo y la contraseña (HU-1.3). */
@Service
class InicioDeSesion {

    private final ControlDeIntentos control;
    private final PasswordEncoder claves;

    /** Hash de una contraseña al azar que nadie conoce, para las cuentas que no existen o no tienen contraseña. */
    private final String hashDeRelleno;

    InicioDeSesion(ControlDeIntentos control, PasswordEncoder claves) {
        this.control = control;
        this.claves = claves;
        this.hashDeRelleno = claves.encode(UUID.randomUUID().toString());
    }

    // Sin @Transactional a propósito: BCrypt es lento y no debe retener una conexión a la base.
    UsuarioActual comprobar(String correo, String contrasena, String ip) {
        control.contarIp(ip);
        var intento = control.sumar(correo.strip().toLowerCase(Locale.ROOT));
        Usuario usuario = intento.cuenta().filter(cuenta -> cuenta.getPasswordHash() != null).orElse(null);

        // Se compara siempre, aunque no haya cuenta: si no, la respuesta más rápida la delataría.
        boolean coincide = claves.matches(contrasena, usuario == null ? hashDeRelleno : usuario.getPasswordHash());
        if (usuario == null || !coincide || usuario.getEstado() == EstadoCuenta.PENDIENTE_ACTIVACION) {
            if (intento.intentos().bloqueadoHasta() != null) {
                throw Rechazos.cuentaBloqueada(intento.intentos().bloqueadoHasta());
            }
            throw Rechazos.credenciales();
        }

        control.olvidar(usuario.getId());
        if (usuario.getEstado() == EstadoCuenta.DESACTIVADA) {
            throw Rechazos.cuentaDesactivada();
        }
        return usuario.comoUsuarioActual();
    }
}
