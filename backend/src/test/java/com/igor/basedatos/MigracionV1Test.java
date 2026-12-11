package com.igor.basedatos;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.jdbc.AutoConfigureTestDatabase;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ClassPathResource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.ConnectionCallback;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.datasource.init.ResourceDatabasePopulator;

/**
 * Comprueba contra un PostgreSQL real que la migración V1 corre y que la base
 * rechaza lo que prohíben las reglas (casos de docs/esquema/pruebas.sql).
 * Cada test corre en una transacción que se deshace al terminar.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(PostgresTest.class)
class MigracionV1Test {

    private static final String INSERTAR_USUARIO = """
            INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol, empresa_cliente_id)
            VALUES ('X', ?, ?, ?, ?, ?)""";

    private static final String INSERTAR_TOKEN = """
            INSERT INTO token_cuenta (usuario_id, tipo, token_hash, expira_en)
            VALUES (?, ?, ?, now() + interval '1 day')""";

    @Autowired
    private JdbcTemplate jdbc;

    @Autowired
    private Flyway flyway;

    private Long empresaId;
    private Long supervisorId;

    @BeforeEach
    void datosBase() {
        empresaId = jdbc.queryForObject(
                "INSERT INTO empresa_cliente (razon_social, nit) VALUES ('Acme', '900123456-7') RETURNING id", Long.class);
        supervisorId = jdbc.queryForObject("""
                INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol)
                VALUES ('Sup', 'sup@a.co', 'CC', '0013', 'SUPERVISOR') RETURNING id""", Long.class);
    }

    @Test
    @DisplayName("Flyway aplica la V1 y no queda nada pendiente")
    void migracionAplicada() {
        assertThat(flyway.info().current().getVersion().getVersion()).isEqualTo("1");
        assertThat(flyway.info().pending()).isEmpty();
    }

    @Test
    @DisplayName("Una cuenta nueva nace pendiente de activación y conserva los ceros del documento")
    void valoresPorDefecto() {
        var usuario = jdbc.queryForMap("SELECT estado, numero_documento FROM usuario WHERE id = ?", supervisorId);

        assertThat(usuario).containsEntry("estado", "PENDIENTE_ACTIVACION").containsEntry("numero_documento", "0013");
    }

    @Test
    @DisplayName("Acepta un cliente con empresa")
    void clienteConEmpresa() {
        assertThat(insertarUsuario("cli@a.co", "CC", "1", "CLIENTE", empresaId)).isEqualTo(1);
    }

    @ParameterizedTest(name = "{0}")
    @CsvSource({
            "cliente sin empresa,          x@a.co,   CC, 1,    CLIENTE,    false, usuario_empresa_solo_cliente",
            "supervisor con empresa,       x@a.co,   CC, 1,    SUPERVISOR, true,  usuario_empresa_solo_cliente",
            "correo con otras mayúsculas,  SUP@A.CO, CC, 1,    TRABAJADOR, false, usuario_correo_unico",
            "documento repetido,           x@a.co,   CC, 0013, TRABAJADOR, false, usuario_documento_unico",
            "rol que no existe,            x@a.co,   CC, 1,    JEFE,       false, usuario_rol_check",
            "tipo de documento inválido,   x@a.co,   XX, 1,    TRABAJADOR, false, usuario_tipo_documento_check",
    })
    @DisplayName("Rechaza usuarios inválidos")
    void usuarioInvalido(String caso, String correo, String tipo, String numero, String rol, boolean conEmpresa,
            String restriccion) {
        Long empresa = conEmpresa ? empresaId : null;

        assertThatThrownBy(() -> insertarUsuario(correo, tipo, numero, rol, empresa))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining(restriccion);
    }

    @Test
    @DisplayName("Rechaza una cuenta activa sin contraseña")
    void activaSinPassword() {
        assertThatThrownBy(() -> jdbc.update("UPDATE usuario SET estado = 'ACTIVA' WHERE id = ?", supervisorId))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("usuario_activa_con_password");
    }

    @Test
    @DisplayName("Rechaza dos empresas con el mismo NIT")
    void nitRepetido() {
        assertThatThrownBy(() -> jdbc.update("INSERT INTO empresa_cliente (razon_social, nit) VALUES ('Otra', '900123456-7')"))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("empresa_cliente_nit_key");
    }

    @Test
    @DisplayName("Rechaza un token repetido")
    void tokenRepetido() {
        String hash = "a".repeat(64);
        jdbc.update(INSERTAR_TOKEN, supervisorId, "ACTIVACION", hash);

        assertThatThrownBy(() -> jdbc.update(INSERTAR_TOKEN, supervisorId, "RECUPERACION", hash))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("token_cuenta_token_hash_key");
    }

    @Test
    @DisplayName("Rechaza un token de un usuario que no existe")
    void tokenSinUsuario() {
        String hash = "b".repeat(64);

        assertThatThrownBy(() -> jdbc.update(INSERTAR_TOKEN, -1, "ACTIVACION", hash))
                .isInstanceOf(DataIntegrityViolationException.class)
                .hasMessageContaining("token_cuenta_usuario_id_fkey");
    }

    @Test
    @DisplayName("Los datos de ejemplo se pueden cargar dos veces sin duplicarse")
    void datosDeEjemplo() {
        var datos = new ResourceDatabasePopulator(new ClassPathResource("db/dev/R__datos_ejemplo.sql"));
        datos.setSqlScriptEncoding("UTF-8");

        jdbc.execute((ConnectionCallback<Void>) conexion -> {
            datos.populate(conexion);
            datos.populate(conexion);
            return null;
        });

        assertThat(jdbc.queryForObject("SELECT count(*) FROM usuario WHERE correo LIKE '%@example.com'", Integer.class))
                .isEqualTo(4);
    }

    private int insertarUsuario(String correo, String tipo, String numero, String rol, Long empresa) {
        return jdbc.update(INSERTAR_USUARIO, correo, tipo, numero, rol, empresa);
    }
}
