# IGOR — Gestor de proyectos

Aplicación web para gestionar proyectos, peticiones de clientes, KPI, documentación, recursos y cronogramas.
Proyecto de grado del SENA, en proceso de endurecimiento de seguridad y refactor como pieza de portafolio.

## Stack

- Java 21, Spring Boot 3.5 (Spring MVC + Thymeleaf, Spring Security)
- MongoDB (Spring Data MongoDB, sesiones con Spring Session)
- Brevo / SMTP para correo, OpenPDF para reportes

## Roles

| Rol        | Qué hace |
|------------|----------|
| CLIENTE    | Registra peticiones y consulta su estado |
| TRABAJADOR | Gestiona peticiones, KPI, cronograma y documentos |
| SUPERVISOR | Gestiona proyectos y recursos, depura información |
| DIRECTOR   | Administra proyectos, clientes y reportes generales |

## Arquitectura

MVC organizado **por módulo de negocio**: cada paquete contiene su controller, service, repository, modelo y DTO.

```
com.igor
├── IgorApplication.java
├── config/          Seguridad, manejo global de errores
├── shared/          Piezas comunes (patrón Command, controllers de navegación)
├── usuarios/        Usuarios, registro y carga masiva
├── clientes/
├── proyectos/
├── recursos/
├── analisis/        Peticiones, KPI, reportes y PDF
├── documentacion/   Documentación por proyecto e historial de cambios
├── documentos/      Subida y descarga de archivos
├── cronograma/
└── correo/          Envío de correos
```

Las vistas Thymeleaf están en `src/main/resources/templates/`.

## Ejecutar en local

1. Copia `.env.example` a `.env` y rellena los valores (MongoDB, correo, Brevo, Google OAuth).
2. Exporta esas variables en tu terminal o configúralas en tu IDE.
3. Ejecuta:

```bash
./mvnw spring-boot:run      # Windows: mvnw.cmd spring-boot:run
```

La app queda en http://localhost:8080.

### Tests

```bash
./mvnw test
```

### Docker

```bash
docker build -t igor .
docker run --env-file .env -p 8080:8080 igor
```

## Estado

Refactor en curso: reorganización por módulos (hecho) → corrección de seguridad
(autorización por rol, CSRF, XSS, validación de subidas) → limpieza de vistas.
