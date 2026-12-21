package com.igor.cuentas;

import java.util.Optional;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    /**
     * Busca la cuenta y la aparta hasta que termine la transacción. Sin eso, varios
     * intentos al mismo tiempo leerían el mismo contador y se saltarían el límite.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select u from Usuario u where lower(u.correo) = :correoEnMinusculas")
    Optional<Usuario> apartarPorCorreo(String correoEnMinusculas);
}
