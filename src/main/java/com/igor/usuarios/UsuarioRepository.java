package com.igor.usuarios;

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;


public interface UsuarioRepository extends MongoRepository<Usuario, String> {
    // Buscar usuario por el campo "usuario"
    Optional<Usuario> findByUsuario(String usuario);
    
    // Buscar usuario por correo (necesario para Gmail)
    Optional<Usuario> findByCorreo(String correo);

    Optional<Usuario> findByRol(String rol);
}