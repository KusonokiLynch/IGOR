# IGOR — Gestión de proyectos para agencias de software

Plataforma web donde una agencia de software gestiona con sus clientes todo el ciclo de un proyecto:
**solicitud → evaluación → proyecto → hitos y tareas → entregables → cierre**, con historial automático y KPI.

Nació como proyecto de grado del SENA y se está rehaciendo como pieza de portafolio.
Visión completa en [docs/01-vision.md](docs/01-vision.md).

## Estructura (monorepo)

```
IGOR/
├── backend/     API REST · Spring Boot 3.5 · Java 21
├── frontend/    SPA · React + TypeScript + Vite (en construcción)
├── docs/        Visión, requisitos, arquitectura, ADRs y backlog
├── aprendizaje/ Lecciones de arquitectura, IA y React, con casos reales del proyecto
├── contexto/    Estado del proyecto y bitácora
└── scripts/     Utilidades (p. ej. sincronizar el backlog con Jira)
```

Cada parte se compila, se prueba y se despliega por separado, pero viven en el mismo repo para que un cambio que toca front y back vaya en un solo PR.

## Stack

| Capa | Tecnología |
|------|------------|
| Backend | API REST con Spring Boot 3.5, Spring Security (sesión + CSRF), Spring Data JPA, OpenAPI |
| Base de datos | PostgreSQL 18 + Flyway |
| Frontend | React + TypeScript + Vite |
| Calidad | SonarQube Cloud: cobertura ≥ 90 % y duplicación < 1 % en código nuevo |
| Despliegue | Render (API) · Neon (BD) · Vercel (frontend) — *propuesta* |

Las decisiones y sus motivos están en [docs/decisiones/](docs/decisiones/).

## Backend

Necesita Docker: la base de datos de desarrollo y los tests corren en contenedores.

```bash
cp .env.example .env              # en la raíz; elige una contraseña
docker compose up -d              # PostgreSQL 18 local
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev   # Windows: mvnw.cmd
./mvnw verify                     # tests (levantan su propio PostgreSQL)
```

Con el perfil `dev`:

- Salud: <http://localhost:8080/api/salud>
- Documentación de la API (Swagger): <http://localhost:8080/api/docs/ui>

## Gestión del proyecto

- **Backlog:** Jira, proyecto IGOR. La fuente es [docs/historias/backlog.md](docs/historias/backlog.md).
- **Estado actual:** [contexto/proyecto.md](contexto/proyecto.md).
