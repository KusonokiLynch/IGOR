package com.igor.compartido.seguridad;

import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Entrega el token CSRF de la sesión: {"headerName": "X-CSRF-TOKEN", "token": "..."}.
 *
 * El front lo pide al arrancar y otra vez después de iniciar o cerrar sesión (Spring
 * cambia el token en ese momento), lo guarda en memoria y lo manda en la cabecera
 * indicada en cada petición que modifica datos. El token viene enmascarado y cambia
 * en cada respuesta (protección contra BREACH); cualquiera de ellos sirve.
 */
@RestController
class CsrfController {

    @GetMapping("/api/csrf")
    CsrfToken csrf(CsrfToken token) {
        return token;
    }
}
