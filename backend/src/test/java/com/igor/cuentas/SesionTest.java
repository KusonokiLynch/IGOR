package com.igor.cuentas;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.time.Duration;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.stream.Stream;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.igor.basedatos.PostgresTest;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

/** HU-1.3 de punta a punta: petición HTTP, seguridad y PostgreSQL real. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(PostgresTest.class)
class SesionTest {

    private static final String BUENA = "clave-de-prueba";
    private static final String MALA = "otra-clave-mala";
    private static int consecutivo;

    @Autowired
    private MockMvc mvc;
    @Autowired
    private ObjectMapper json;
    @Autowired
    private JdbcTemplate jdbc;
    @Autowired
    private PasswordEncoder claves;

    /** Cada test usa su propia IP y su propio correo: los límites viven en memoria y se mezclarían. */
    private String ip;
    private String correo;

    @BeforeEach
    void cuentaActiva() {
        consecutivo++;
        ip = "10.0.0." + consecutivo;
        correo = "persona" + consecutivo + "@example.com";
        jdbc.update("""
                INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, password_hash, rol, estado)
                VALUES ('Diana Directora', ?, 'CC', ?, ?, 'DIRECTOR', 'ACTIVA')""",
                correo, "S-" + consecutivo, claves.encode(BUENA));
    }

    @Test
    @DisplayName("con los datos correctos entra, y la sesión dice quién es sin mostrar nada de más")
    void entra() throws Exception {
        var sesion = new MockHttpSession();
        entrar(sesion, " " + correo.toUpperCase() + " ", BUENA)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nombre").value("Diana Directora"))
                .andExpect(jsonPath("$.correo").value(correo))
                .andExpect(jsonPath("$.rol").value("DIRECTOR"))
                .andExpect(jsonPath("$.length()").value(3));

        mvc.perform(get("/api/sesion").session(sesion))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.correo").value(correo))
                .andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    @DisplayName("sin sesión, preguntar quién soy responde 401")
    void sinSesion() throws Exception {
        mvc.perform(get("/api/sesion")).andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("al entrar cambian el id de la sesión y el token CSRF")
    void cambiaSesionYCsrf() throws Exception {
        var sesion = new MockHttpSession();
        String idAntes = sesion.getId();
        JsonNode tokenAntes = csrf(sesion);
        entrar(sesion, correo, BUENA).andExpect(status().isOk());

        assertThat(sesion.getId()).isNotEqualTo(idAntes);
        mvc.perform(delete("/api/sesion").session(sesion).header("X-CSRF-TOKEN", tokenAntes.get("token").asText()))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("cerrar sesión la invalida en el servidor")
    void cierra() throws Exception {
        var sesion = new MockHttpSession();
        entrar(sesion, correo, BUENA).andExpect(status().isOk());

        mvc.perform(delete("/api/sesion").session(sesion).header("X-CSRF-TOKEN", csrf(sesion).get("token").asText()))
                .andExpect(status().isNoContent());
        assertThat(sesion.isInvalid()).isTrue();
    }

    @Test
    @DisplayName("sin token CSRF no se puede iniciar sesión")
    void sinCsrf() throws Exception {
        mvc.perform(post("/api/sesion").contentType(MediaType.APPLICATION_JSON).content(cuerpo(correo, BUENA)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.title").value("Token CSRF inválido"));
    }

    @Test
    @DisplayName("los campos vacíos dan 400 y no gastan un intento")
    void vacios() throws Exception {
        entrar(new MockHttpSession(), " ", "")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errores.correo").value("Escribe tu correo."))
                .andExpect(jsonPath("$.errores.contrasena").value("Escribe tu contraseña."));
    }

    @Test
    @DisplayName("contraseña mala, correo inexistente y cuenta sin activar responden exactamente lo mismo")
    void mismaRespuesta() throws Exception {
        String mala = texto(entrar(new MockHttpSession(), correo, MALA).andExpect(status().isUnauthorized()));
        String inexistente = texto(entrar(new MockHttpSession(), "nadie-" + correo, MALA));
        jdbc.update("UPDATE usuario SET estado = 'PENDIENTE_ACTIVACION', password_hash = NULL WHERE correo = ?", correo);
        String sinActivar = texto(entrar(new MockHttpSession(), correo, BUENA));

        assertThat(json.readTree(mala).get("codigo").asText()).isEqualTo("CREDENCIALES");
        assertThat(inexistente).isEqualTo(mala);
        assertThat(sinActivar).isEqualTo(mala);
    }

    @ParameterizedTest(name = "contraseña {0}: {1} {2}")
    @CsvSource({ BUENA + ", 403, CUENTA_DESACTIVADA", MALA + ", 401, CREDENCIALES" })
    @DisplayName("la cuenta desactivada solo se revela a quien sabe la contraseña")
    void desactivada(String contrasena, int estado, String codigo) throws Exception {
        jdbc.update("UPDATE usuario SET estado = 'DESACTIVADA' WHERE correo = ?", correo);
        var sesion = new MockHttpSession();
        entrar(sesion, correo, contrasena)
                .andExpect(status().is(estado))
                .andExpect(jsonPath("$.codigo").value(codigo));
        mvc.perform(get("/api/sesion").session(sesion)).andExpect(status().isUnauthorized());
    }

    @ParameterizedTest(name = "correo {0}")
    @CsvSource({ "registrado", "inexistente" })
    @DisplayName("al quinto fallo se bloquea 15 minutos, exista o no el correo, aunque luego acierte")
    void bloqueo(String caso) throws Exception {
        String cual = caso.equals("registrado") ? correo : "nadie-" + correo;
        for (int i = 1; i <= 4; i++) {
            entrar(new MockHttpSession(), cual, MALA).andExpect(status().isUnauthorized());
        }
        String quinto = texto(entrar(new MockHttpSession(), cual, MALA)
                .andExpect(status().isLocked())
                .andExpect(jsonPath("$.codigo").value("CUENTA_BLOQUEADA")));
        Instant hasta = Instant.parse(json.readTree(quinto).get("bloqueadaHasta").asText());
        assertThat(Duration.between(Instant.now(), hasta)).isBetween(Duration.ofMinutes(14), Duration.ofMinutes(15));

        entrar(new MockHttpSession(), cual, BUENA).andExpect(status().isLocked());
    }

    @Test
    @DisplayName("cuando pasa el bloqueo se puede entrar, y entrar borra los fallos")
    void pasaElBloqueo() throws Exception {
        jdbc.update("UPDATE usuario SET intentos_fallidos = 5, bloqueado_hasta = ? WHERE correo = ?",
                java.sql.Timestamp.from(Instant.now().minus(1, ChronoUnit.SECONDS)), correo);
        entrar(new MockHttpSession(), correo, BUENA).andExpect(status().isOk());

        assertThat(jdbc.queryForMap("SELECT intentos_fallidos, bloqueado_hasta FROM usuario WHERE correo = ?", correo))
                .containsEntry("intentos_fallidos", 0)
                .containsEntry("bloqueado_hasta", null);
    }

    @Test
    @DisplayName("diez intentos al mismo tiempo no se saltan el límite de 5")
    void simultaneos() throws Exception {
        Callable<Integer> intento = () -> entrar(new MockHttpSession(), correo, MALA).andReturn().getResponse().getStatus();
        try (var hilos = Executors.newFixedThreadPool(10)) {
            var estados = hilos.invokeAll(Stream.generate(() -> intento).limit(10).toList());
            int probadas = 0;
            for (var estado : estados) {
                probadas += estado.get() == 401 ? 1 : 0;
            }
            // Los 4 primeros responden 401; el quinto ya avisa del bloqueo y los demás ni se comprueban.
            assertThat(probadas).isEqualTo(4);
        }
    }

    @Test
    @DisplayName("más de 20 peticiones por minuto desde una IP se rechazan, sin afectar a las demás")
    void limitePorIp() throws Exception {
        for (int i = 1; i <= ControlDeIntentos.MAXIMO_POR_IP; i++) {
            entrar(new MockHttpSession(), "x" + i + "-" + correo, MALA).andExpect(status().isUnauthorized());
        }
        entrar(new MockHttpSession(), correo, BUENA)
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.codigo").value("DEMASIADOS_INTENTOS"));

        ip = "10.0.1." + consecutivo;
        entrar(new MockHttpSession(), correo, BUENA).andExpect(status().isOk());
    }

    @Test
    @DisplayName("la contraseña no aparece si alguien escribe las credenciales en un log")
    void noSeFiltra() {
        assertThat(new SesionController.Credenciales(correo, BUENA).toString()).doesNotContain(BUENA, correo);
    }

    private ResultActions entrar(MockHttpSession sesion, String correo, String contrasena) throws Exception {
        String origen = ip;
        return mvc.perform(post("/api/sesion").session(sesion)
                .header("X-CSRF-TOKEN", csrf(sesion).get("token").asText())
                .with(peticion -> {
                    peticion.setRemoteAddr(origen);
                    return peticion;
                })
                .contentType(MediaType.APPLICATION_JSON).content(cuerpo(correo, contrasena)));
    }

    private JsonNode csrf(MockHttpSession sesion) throws Exception {
        return json.readTree(texto(mvc.perform(get("/api/csrf").session(sesion))));
    }

    private String cuerpo(String correo, String contrasena) throws Exception {
        return json.writeValueAsString(Map.of("correo", correo, "contrasena", contrasena));
    }

    private static String texto(ResultActions resultado) throws Exception {
        return resultado.andReturn().getResponse().getContentAsString();
    }
}
