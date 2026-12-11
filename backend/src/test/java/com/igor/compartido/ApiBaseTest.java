package com.igor.compartido;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.igor.basedatos.PostgresTest;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.web.ServerProperties;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.web.server.Cookie.SameSite;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/** Comportamiento común a toda la API: seguridad, CSRF y formato de errores (T-10.3). */
@SpringBootTest
@AutoConfigureMockMvc
@Import({ PostgresTest.class, ApiBaseTest.ControladorDePrueba.class })
class ApiBaseTest {

    private static final String PROBLEMA = MediaType.APPLICATION_PROBLEM_JSON_VALUE;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @Test
    @DisplayName("la salud es pública y no da detalles")
    void saludPublica() throws Exception {
        mvc.perform(get("/api/salud"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.components").doesNotExist());
    }

    @Test
    @DisplayName("sin sesión, cualquier otro endpoint responde 401 en Problem Details")
    void sinSesion() throws Exception {
        mvc.perform(get("/api/prueba/hola"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA))
                .andExpect(jsonPath("$.title").value("Sesión requerida"))
                .andExpect(jsonPath("$.status").value(401));
    }

    @Test
    @WithMockUser
    @DisplayName("con sesión, el endpoint responde")
    void conSesion() throws Exception {
        mvc.perform(get("/api/prueba/hola"))
                .andExpect(status().isOk())
                .andExpect(content().string("hola"));
    }

    @Test
    @DisplayName("/api/csrf entrega el token en el cuerpo, no en una cookie")
    void entregaCsrf() throws Exception {
        mvc.perform(get("/api/csrf"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.headerName").value("X-CSRF-TOKEN"))
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(cookie().doesNotExist("XSRF-TOKEN"));
    }

    @Test
    @WithMockUser
    @DisplayName("un POST con un token CSRF inventado se rechaza con 403")
    void postConCsrfFalso() throws Exception {
        var csrf = pedirCsrf();
        mvc.perform(post("/api/prueba/persona").session(csrf.sesion()).header("X-CSRF-TOKEN", "inventado")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Ana\",\"correo\":\"ana@ejemplo.co\"}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.title").value("Token CSRF inválido"));
    }

    @Test
    @WithMockUser
    @DisplayName("un POST sin token CSRF se rechaza con 403")
    void postSinCsrf() throws Exception {
        mvc.perform(post("/api/prueba/persona").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Ana\",\"correo\":\"ana@ejemplo.co\"}"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA))
                .andExpect(jsonPath("$.title").value("Token CSRF inválido"));
    }

    @Test
    @WithMockUser
    @DisplayName("un POST con el token de /api/csrf en la cabecera pasa")
    void postConCsrf() throws Exception {
        mvc.perform(postConCsrf("/api/prueba/persona").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\"Ana\",\"correo\":\"ana@ejemplo.co\"}"))
                .andExpect(status().isOk())
                .andExpect(content().string("Ana"));
    }

    @Test
    @WithMockUser
    @DisplayName("los datos inválidos dan 400 con el error de cada campo")
    void validacion() throws Exception {
        mvc.perform(postConCsrf("/api/prueba/persona").contentType(MediaType.APPLICATION_JSON)
                .content("{\"nombre\":\" \",\"correo\":\"no-es-correo\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA))
                .andExpect(jsonPath("$.title").value("Datos inválidos"))
                .andExpect(jsonPath("$.errores.nombre").exists())
                .andExpect(jsonPath("$.errores.correo").exists());
    }

    @Test
    @WithMockUser
    @DisplayName("un JSON mal formado da 400 en Problem Details")
    void jsonMalFormado() throws Exception {
        mvc.perform(postConCsrf("/api/prueba/persona").contentType(MediaType.APPLICATION_JSON)
                .content("{esto no es json"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA));
    }

    @Test
    @WithMockUser(roles = "CLIENTE")
    @DisplayName("sin el rol exigido responde 403")
    void sinRol() throws Exception {
        mvc.perform(get("/api/prueba/director"))
                .andExpect(status().isForbidden())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA))
                .andExpect(jsonPath("$.title").value("Sin permiso"));
    }

    @Test
    @WithMockUser(roles = "DIRECTOR")
    @DisplayName("con el rol exigido responde")
    void conRol() throws Exception {
        mvc.perform(get("/api/prueba/director")).andExpect(status().isOk());
    }

    @Test
    @WithMockUser
    @DisplayName("una ruta que no existe da 404 en Problem Details")
    void noExiste() throws Exception {
        mvc.perform(get("/api/no-existe"))
                .andExpect(status().isNotFound())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA));
    }

    @Test
    @WithMockUser
    @DisplayName("un error inesperado da 500 sin filtrar detalles internos")
    void errorInterno() throws Exception {
        mvc.perform(get("/api/prueba/falla"))
                .andExpect(status().isInternalServerError())
                .andExpect(content().contentTypeCompatibleWith(PROBLEMA))
                .andExpect(jsonPath("$.title").value("Error interno"))
                .andExpect(content().string(not(containsString("secreto"))))
                .andExpect(content().string(not(containsString("IllegalStateException"))));
    }

    @Test
    @DisplayName("Swagger está apagado fuera del perfil dev")
    void swaggerApagado() throws Exception {
        mvc.perform(get("/api/docs")).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("la cookie de sesión es HttpOnly, Secure, SameSite=Lax y dura 30 min")
    void cookieDeSesion(@Autowired ServerProperties servidor) {
        var sesion = servidor.getServlet().getSession();
        assertThat(sesion.getCookie().getHttpOnly()).isTrue();
        assertThat(sesion.getCookie().getSecure()).isTrue();
        assertThat(sesion.getCookie().getSameSite()).isEqualTo(SameSite.LAX);
        assertThat(sesion.getTimeout()).hasMinutes(30);
    }

    @Test
    @DisplayName("las contraseñas se guardan con BCrypt")
    void bcrypt(@Autowired PasswordEncoder claves) {
        String hash = claves.encode("una-clave-larga");
        assertThat(hash).startsWith("{bcrypt}");
        assertThat(claves.matches("una-clave-larga", hash)).isTrue();
    }

    private record Csrf(MockHttpSession sesion, String cabecera, String token) {
    }

    /** Lo mismo que hará el front: pedir el token a /api/csrf dentro de su sesión. */
    private Csrf pedirCsrf() throws Exception {
        var resultado = mvc.perform(get("/api/csrf")).andReturn();
        var cuerpo = json.readTree(resultado.getResponse().getContentAsString());
        return new Csrf((MockHttpSession) resultado.getRequest().getSession(),
                cuerpo.get("headerName").asText(), cuerpo.get("token").asText());
    }

    /**
     * POST con el token en la cabecera. (No se usa csrf() de spring-security-test porque
     * cambia el repositorio de tokens de todo el contexto y engaña a los demás tests.)
     */
    private MockHttpServletRequestBuilder postConCsrf(String url) throws Exception {
        var csrf = pedirCsrf();
        return post(url).session(csrf.sesion()).header(csrf.cabecera(), csrf.token());
    }

    record Persona(@NotBlank String nombre, @Email String correo) {
    }

    /** Endpoints que solo existen en los tests, para ejercitar la configuración. */
    @RestController
    static class ControladorDePrueba {

        @GetMapping("/api/prueba/hola")
        String hola() {
            return "hola";
        }

        @PostMapping("/api/prueba/persona")
        String persona(@Valid @RequestBody Persona persona) {
            return persona.nombre();
        }

        @PreAuthorize("hasRole('DIRECTOR')")
        @GetMapping("/api/prueba/director")
        String director() {
            return "ok";
        }

        @GetMapping("/api/prueba/falla")
        String falla() {
            throw new IllegalStateException("secreto");
        }
    }
}
