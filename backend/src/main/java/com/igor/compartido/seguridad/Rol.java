package com.igor.compartido.seguridad;

/** Los cuatro roles de IGOR. En {@code @PreAuthorize} se usan como hasRole('DIRECTOR'). */
public enum Rol {
    CLIENTE, TRABAJADOR, SUPERVISOR, DIRECTOR
}
