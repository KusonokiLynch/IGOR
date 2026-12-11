package com.igor.compartido.seguridad;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * El front lo llama al arrancar para recibir la cookie XSRF-TOKEN, que luego
 * devuelve en la cabecera X-XSRF-TOKEN de cada petición que modifica datos.
 * La cookie la pone {@link CsrfParaSpa}; aquí no hace falta cuerpo.
 */
@RestController
class CsrfController {

    @GetMapping("/api/csrf")
    ResponseEntity<Void> csrf() {
        return ResponseEntity.noContent().build();
    }
}
