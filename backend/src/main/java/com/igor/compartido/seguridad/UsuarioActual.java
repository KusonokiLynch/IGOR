package com.igor.compartido.seguridad;

import java.io.Serializable;

/**
 * Quién tiene la sesión abierta. Es lo único que se guarda en ella: ni la entidad
 * ni la contraseña. Un controlador lo recibe con {@code @AuthenticationPrincipal}.
 */
public record UsuarioActual(Long id, String nombre, String correo, Rol rol) implements Serializable {
}
