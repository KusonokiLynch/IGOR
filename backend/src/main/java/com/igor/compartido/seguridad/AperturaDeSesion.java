package com.igor.compartido.seguridad;

import java.util.List;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.session.ChangeSessionIdAuthenticationStrategy;
import org.springframework.security.web.authentication.session.CompositeSessionAuthenticationStrategy;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfAuthenticationStrategy;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.stereotype.Component;

/** Deja la sesión abierta. Es lo que haría el formulario de login de Spring, que aquí no se usa. */
@Component
public class AperturaDeSesion {

    private final SecurityContextRepository contextos = new HttpSessionSecurityContextRepository();
    private final SessionAuthenticationStrategy alEntrar;

    AperturaDeSesion(CsrfTokenRepository csrf) {
        // Al entrar cambian el id de la sesión y el token CSRF. Así, quien conociera los
        // de antes no puede usar la sesión ya iniciada (ataque de fijación de sesión).
        this.alEntrar = new CompositeSessionAuthenticationStrategy(List.of(
                new ChangeSessionIdAuthenticationStrategy(), new CsrfAuthenticationStrategy(csrf)));
    }

    public void abrir(UsuarioActual usuario, HttpServletRequest peticion, HttpServletResponse respuesta) {
        var autenticacion = UsernamePasswordAuthenticationToken.authenticated(usuario, null,
                AuthorityUtils.createAuthorityList("ROLE_" + usuario.rol()));
        alEntrar.onAuthentication(autenticacion, peticion, respuesta);

        var contexto = SecurityContextHolder.createEmptyContext();
        contexto.setAuthentication(autenticacion);
        SecurityContextHolder.setContext(contexto);
        contextos.saveContext(contexto, peticion, respuesta);
    }
}
