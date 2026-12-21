# IGOR — Estado del proyecto

> Este archivo se actualiza cada vez que algo cambia. El registro por fecha está en [bitacora.md](bitacora.md).
> **Última actualización:** 2026-12-20 (HU-1.3 y nuevo diseño del acceso, en revisión)

## Qué es
Plataforma web para **agencias de software** que gestionan con sus clientes externos todo el ciclo de un proyecto: solicitud → evaluación → proyecto → planificación (hitos y tareas) → entregables → cierre, con historial automático y KPI. La visión completa está en [docs/01-vision.md](../docs/01-vision.md).

Nació como proyecto de grado del SENA (Spring MVC + MongoDB + Thymeleaf). Ahora se **rehace** como pieza de portafolio, conservando la idea de negocio.

## Stack decidido
| Capa | Tecnología | ADR |
|------|------------|-----|
| Backend | Spring Boot 3.5 (Java 21) como API REST, organizado por módulos; sesión con cookie + CSRF, errores en Problem Details, Swagger en dev | [0001](../docs/decisiones/0001-api-rest-y-spa.md) |
| Frontend | React + TypeScript + Vite + MUI | [0002](../docs/decisiones/0002-react-typescript.md) |
| Base de datos | PostgreSQL + JPA + Flyway, arrancando sin datos | [0003](../docs/decisiones/0003-postgresql.md) |
| Despliegue | Render (API) + Neon (BD) + Vercel (frontend) — *propuesta* | [0004](../docs/decisiones/0004-despliegue.md) |
| Calidad | SonarQube Cloud: cobertura ≥ 90 %, duplicación < 1 % en código nuevo | [0005](../docs/decisiones/0005-quality-gate.md) |

## Dónde está cada cosa
| Qué | Dónde |
|-----|-------|
| Mockups | Adjuntos en cada historia de Jira (no van en el repo) |
| Código | `github.com/KusonokiLynch/IGOR` (repo **público**) |
| Backlog | Jira `kusonoki.atlassian.net`, proyecto IGOR (clave `SCRUM`) |
| Fuente del backlog | [docs/historias/backlog.md](../docs/historias/backlog.md), se sincroniza con `scripts/jira-cargar-backlog.ps1` |
| Análisis de calidad | SonarQube Cloud, proyecto `KusonokiLynch_IGOR` |
| Documentación | [docs/](../docs/README.md) |

## Estructura del repo (monorepo)
```
backend/    API Spring Boot: com.igor.compartido (seguridad, errores) + un paquete por módulo (com.igor.cuentas)
frontend/   React + TypeScript + MUI
docs/          documentación del producto
aprendizaje/   lecciones (arquitectura, IA, React)
contexto/  scripts/
```
En Render hay que configurar **Root Directory = `backend`** para que encuentre el `Dockerfile`.

## Ramas y PR
| Rama | Contenido | Estado |
|------|-----------|--------|
| `chore/organizar-repo` | Limpieza del repo, código por módulos (`com.igor`) y bugs de Sonar | ✅ Fusionada (PR #1) |
| `docs/documentacion-inicial` | Visión, ADRs, backlog y script de Jira | ✅ Fusionada (PR #2) |
| `chore/monorepo` | Backend movido a `backend/`, README de monorepo, E1 replanteada y `contexto/` | ✅ Fusionada (PR #4) |
| `docs/rescate-legado` | Rescate del IGOR original, 02-requisitos, 03-dominio, ADR 0006, Sonar 0.1.0 | ✅ Fusionada (PR #5) |
| `docs/esquema-bd` | Esquema de la BD validado, 4 huecos decididos, HU-3.8, lección 2, bóveda de Obsidian + `CLAUDE.md` | ✅ Fusionada (PR #6) |
| `feat/t-10.1-ci` | Workflow de CI/CD (T-10.1) y PostgreSQL con Flyway (T-10.2) | ✅ Fusionada (PR #8) |
| `feat/t-10.3-api` | Retiro del código viejo (Mongo, Thymeleaf, correo) y esqueleto de la API (T-10.3) | ✅ Fusionada (PR #9) |
| `feat/e1-pantallas` | Pantallas del Sprint 0 (HU-1.1 a HU-1.5) con API simulada | ✅ Fusionada (PR #10) |
| `docs/backlog-1.4` | HU-1.1 y HU-1.3 con las decisiones del 2026-12-15 | ✅ Fusionada (PR #11) |
| `feat/t-10.5-despliegue` | Imagen de Docker, reenvío de `/api` en Vercel y guía de despliegue (T-10.5) | ✅ Fusionada (PR #12) |
| `feat/login-diseno` | Diseño "la mesa" del acceso, API de sesión (HU-1.3) y subagentes `paco` y `ramiro` | 🔄 En revisión |

## Sprint actual
**Sprint 0** (2026-12-03 → 2026-12-17)
**Meta:** una persona puede recibir su cuenta, activarla, iniciar sesión, recuperar su contraseña y llegar a un panel según su rol.

| Historia | Jira | Estado |
|----------|------|--------|
| HU-1.1 Crear cuenta | SCRUM-60 | Mockup y pantalla listos; falta la API |
| HU-1.2 Activar cuenta | SCRUM-7 | Mockup y pantalla listos; falta la API |
| HU-1.3 Iniciar y cerrar sesión | SCRUM-6 | API y pantalla listas, en revisión |
| HU-1.4 Panel de inicio según el rol | SCRUM-59 | Mockup y pantalla listos; falta la API |
| HU-1.5 Recuperar contraseña | SCRUM-8 | Mockup y pantalla listos; falta la API |

> Las historias necesitan la base técnica de E10 (CI con Quality Gate, Postgres + Flyway, esqueleto de la API y del frontend). **Pendiente decidir** si esas tareas entran al Sprint 0.

## Documentación
| Documento | Estado |
|-----------|--------|
| 01 · Visión | v0.3 ✅ (con riesgos) |
| 02 · Requisitos | Borrador v0.1 ✅ (33 RNF medibles + matriz de autorización) |
| 03 · Dominio | Borrador v0.2 ✅ (glosario, reglas, ciclos de vida, ER alineado con el esquema) |
| Esquema de la BD (`docs/esquema/`) | v0.1 ✅ — 17 tablas + vista, validado en PostgreSQL 18.7 (25/25 pruebas, misma versión que Neon); adjunto en SCRUM-53 |
| Aprendizaje (`aprendizaje/`, sección aparte en la raíz) | Arquitectura: lección 1 (relaciones de la BD) y 2 (del dominio al esquema físico) · IA: lección 1 (documentación para agentes) · Ruta de 9 lecciones de arquitectura |
| 04 · Arquitectura | Pendiente — es el tema en el que más se quiere aprender; se escribirá en formato de enseñanza |
| 05 · Calidad | Pendiente |
| Backlog | v1.4 ✅ (10 épicas, 42 historias, 6 tareas técnicas; Jira SCRUM-5..63) |
| Rescate del IGOR original (`docs/legado/`) | v1 ✅ — 3 informes detallados + resumen |

## Pendientes y riesgos
- 🟡 RNF-USA-06 a medias: solo los nombres de roles, estados y documentos están centralizados (`frontend/src/textos.ts`); el resto de los textos vive en cada página.
- 🔴 **Credenciales filtradas** en el historial público de git. **Gmail y Google OAuth** siguen pendientes de rotar (solo el dueño de las cuentas puede hacerlo). La de **MongoDB Atlas** deja de ser un riesgo si se confirma que el cluster fue eliminado (tarea T-10.6, SCRUM-57).
- ✅ **Back publicado (T-10.5, 2026-12-20):** Render conectado a Neon, migración V1 aplicada y `/api` funcionando a través de Vercel. Detalle en el [ADR-0004](../docs/decisiones/0004-despliegue.md).
- 🟡 **Arranque lento en el plan gratis de Render:** el back tarda unos 2 minutos en arrancar. Render lo duerme tras un rato sin uso, así que la primera visita espera eso.
- 🟡 **El límite por IP se puede esquivar** llamando a Render directamente con una cabecera `X-Forwarded-For` falsa. El bloqueo por cuenta sí se mantiene. Para cerrarlo haría falta que Render solo acepte lo que llega de Vercel.
- 🟡 La sesión vive en la memoria del back: cada despliegue o cada vez que Render se duerme cierra todas las sesiones. Se resuelve con Spring Session JDBC.
- 🟡 Flyway avisa que PostgreSQL 18 (Neon) es más nuevo que lo que tiene probado. La migración funcionó; revisar al actualizar dependencias.
- ✅ **Quality Gate de `main` en verde** desde la fusión del PR #6 (2026-12-08). Los hotspots heredados quedaron fuera del código nuevo gracias a la línea base 0.1.0.
- 🟡 SonarQube Cloud ya analiza desde el CI con cobertura (T-10.1), pero con el gate por defecto ("Sonar way": 80 %). Falta crear el gate propio de 90 % (ADR 0005).
- ✅ Huecos del rescate: **decididos los 12** (2026-12-07) y sincronizados con Jira (HU-3.8 = SCRUM-63).
- 🟡 **ADR 0006 propuesto:** archivos de entregables en Cloudflare R2 (el disco de Render se borra y Neon tiene 1 GB). Falta la aprobación del dueño. Antes de E6.
- 📌 **Bóveda de Obsidian = este repo.** Abrir en Obsidian la carpeta raíz del repo ("Abrir carpeta como bóveda"); la configuración ya está en `.obsidian/app.json`. Las reglas para agentes están en `CLAUDE.md`.
- ✅ Librería de componentes de React: **MUI** (2026-12-09, ver ADR-0002).
- ✅ **Frontend en Vercel:** <https://igor-two-amber.vercel.app> (proyecto `igor`). Lo publica el workflow en cada fusión a `main` (primera vez: PR #8, 2026-12-11). No conectar GitHub en Vercel: publicaría dos veces.
- ✅ **Base de datos de desarrollo decidida (2026-12-08): Docker** (PostgreSQL 18 con docker-compose) y Testcontainers para los tests. Docker Desktop instalado y funcionando (2026-12-08).
- ✅ **Neon creado** (2026-12-08): cuenta del dueño, PostgreSQL 18.7 (base `neondb`), región AWS US East 2 (Ohio). Solo producción; la usa la API de Render, también en Ohio. Detalle en ADR-0004.
