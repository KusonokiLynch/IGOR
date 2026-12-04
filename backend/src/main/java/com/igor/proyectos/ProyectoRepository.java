package com.igor.proyectos;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;


@Repository
public interface ProyectoRepository extends MongoRepository<Proyecto, String> {
    // Aquí puedes definir métodos personalizados si los necesitas más adelante
}
