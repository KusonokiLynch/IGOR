package com.igor.basedatos;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.containers.PostgreSQLContainer;

/** PostgreSQL real y desechable para los tests, con la misma versión que producción. */
@TestConfiguration(proxyBeanMethods = false)
public class PostgresTest {

    // Spring apaga el contenedor al cerrar el contexto (PostgreSQLContainer es AutoCloseable).
    @Bean
    @ServiceConnection
    @SuppressWarnings("resource")
    public PostgreSQLContainer<?> postgres() {
        return new PostgreSQLContainer<>("postgres:18");
    }
}
