package com.igor.cuentas;

import com.igor.compartido.seguridad.Rol;
import com.igor.compartido.seguridad.UsuarioActual;

import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/** Tabla usuario. Solo tiene las columnas que se usan hasta ahora; las demás llegan con sus historias. */
@Entity
class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nombreCompleto;

    @Column(nullable = false)
    private String correo;

    /** Nulo hasta que la persona activa su cuenta. */
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Rol rol;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoCuenta estado;

    @Embedded
    private Intentos intentos;

    /** Lo exige JPA. */
    protected Usuario() {
    }

    Long getId() {
        return id;
    }

    String getPasswordHash() {
        return passwordHash;
    }

    EstadoCuenta getEstado() {
        return estado;
    }

    Intentos getIntentos() {
        return intentos;
    }

    void setIntentos(Intentos intentos) {
        this.intentos = intentos;
    }

    UsuarioActual comoUsuarioActual() {
        return new UsuarioActual(id, nombreCompleto, correo, rol);
    }
}
