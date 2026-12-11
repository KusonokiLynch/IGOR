package com.igor;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// Sin el usuario en memoria que Spring crea por defecto: las cuentas viven en la tabla usuario.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class IgorApplication {

	public static void main(String[] args) {
		SpringApplication.run(IgorApplication.class, args);
	}

}
