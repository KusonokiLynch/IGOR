package com.igor.cuentas;

import com.igor.compartido.seguridad.AperturaDeSesion;
import com.igor.compartido.seguridad.Rol;
import com.igor.compartido.seguridad.UsuarioActual;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Iniciar sesión y saber quién la tiene abierta (HU-1.3).
 * Cerrarla es DELETE /api/sesion y lo atiende Spring Security (ver SeguridadConfig).
 */
@RestController
@RequestMapping("/api/sesion")
class SesionController {

    private final InicioDeSesion inicio;
    private final AperturaDeSesion apertura;

    SesionController(InicioDeSesion inicio, AperturaDeSesion apertura) {
        this.inicio = inicio;
        this.apertura = apertura;
    }

    record Credenciales(
            @NotBlank(message = "Escribe tu correo.") @Size(max = 254, message = "El correo es muy largo.") String correo,
            @NotBlank(message = "Escribe tu contraseña.") @Size(max = 200, message = "La contraseña es muy larga.") String contrasena) {

        /** Los records muestran todos sus campos: este no debe acabar en un log (RNF-SEG-03). */
        @Override
        public String toString() {
            return "Credenciales[ocultas]";
        }
    }

    record SesionResponse(String nombre, String correo, Rol rol) {

        static SesionResponse de(UsuarioActual usuario) {
            return new SesionResponse(usuario.nombre(), usuario.correo(), usuario.rol());
        }
    }

    @PostMapping
    SesionResponse iniciar(@Valid @RequestBody Credenciales credenciales, HttpServletRequest peticion,
            HttpServletResponse respuesta) {
        UsuarioActual usuario = inicio.comprobar(credenciales.correo(), credenciales.contrasena(),
                peticion.getRemoteAddr());
        apertura.abrir(usuario, peticion, respuesta);
        return SesionResponse.de(usuario);
    }

    @GetMapping
    SesionResponse actual(@AuthenticationPrincipal UsuarioActual usuario) {
        return SesionResponse.de(usuario);
    }
}
