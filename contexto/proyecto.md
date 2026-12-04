# IGOR — Estado del proyecto

> Este archivo se actualiza cada vez que algo cambia. El registro por fecha está en [bitacora.md](bitacora.md).
> **Última actualización:** 2026-12-04

## Qué es
Plataforma web para **agencias de software** que gestionan con sus clientes externos todo el ciclo de un proyecto: solicitud → evaluación → proyecto → planificación (hitos y tareas) → entregables → cierre, con historial automático y KPI. La visión completa está en [docs/01-vision.md](../docs/01-vision.md).

Nació como proyecto de grado del SENA (Spring MVC + MongoDB + Thymeleaf). Ahora se **rehace** como pieza de portafolio, conservando la idea de negocio.

## Stack decidido
| Capa | Tecnología | ADR |
|------|------------|-----|
| Backend | Spring Boot 3.5 (Java 21) como API REST, organizado por módulos | [0001](../docs/decisiones/0001-api-rest-y-spa.md) |
| Frontend | React + TypeScript + Vite (sin Tailwind; librería de componentes por definir) | [0002](../docs/decisiones/0002-react-typescript.md) |
| Base de datos | PostgreSQL + JPA + Flyway, arrancando sin datos | [0003](../docs/decisiones/0003-postgresql.md) |
| Despliegue | Render (API) + Neon (BD) + Vercel (frontend) — *propuesta* | [0004](../docs/decisiones/0004-despliegue.md) |
| Calidad | SonarQube Cloud: cobertura ≥ 90 %, duplicación < 1 % en código nuevo | [0005](../docs/decisiones/0005-quality-gate.md) |

## Estructura del repo (decidida: monorepo)

```
IGOR/
├── backend/     Spring Boot (hoy todavía en la raíz; se mueve tras fusionar PR #1 y PR de docs)
├── frontend/    React + TypeScript (se crea en T-10.4)
├── docs/        documentación y ADRs
├── contexto/    estado del proyecto y bitácora
└── scripts/     utilidades (sync con Jira)
```

## Dónde está cada cosa
| Qué | Dónde |
|-----|-------|
| Código | `github.com/KusonokiLynch/IGOR` (repo **público**) |
| Backlog | Jira `kusonoki.atlassian.net`, proyecto IGOR (clave `SCRUM`) |
| Fuente del backlog | [docs/historias/backlog.md](../docs/historias/backlog.md), se sincroniza con `scripts/jira-cargar-backlog.ps1` |
| Análisis de calidad | SonarQube Cloud, proyecto `KusonokiLynch_IGOR` |
| Documentación | [docs/](../docs/README.md) |

## Ramas y PR abiertos
| Rama | Contenido | Estado |
|------|-----------|--------|
| `chore/organizar-repo` | Limpieza del repo + código reorganizado por módulos (`com.igor`) + bugs de Sonar | PR #1 abierto, **Quality Gate OK**, pendiente de fusionar |
| `docs/documentacion-inicial` | Visión, ADRs, backlog, script de Jira, esta carpeta | PR #3 abierto, fusionar después del #1 |

## Sprint actual
**Sprint 0** (2026-12-03 → 2026-12-17)
**Meta:** una persona puede recibir su cuenta, activarla, iniciar sesión, recuperar su contraseña y llegar a un panel según su rol.

| Historia | Jira | Estado |
|----------|------|--------|
| HU-1.1 Crear cuenta | SCRUM-60 | Por hacer |
| HU-1.2 Activar cuenta | SCRUM-7 | Por hacer |
| HU-1.3 Iniciar y cerrar sesión | SCRUM-6 | Por hacer |
| HU-1.4 Panel de inicio según el rol | SCRUM-59 | Por hacer |
| HU-1.5 Recuperar contraseña | SCRUM-8 | Por hacer |

> Las historias necesitan la base técnica de E10 (CI con Quality Gate, Postgres + Flyway, esqueleto de la API y del frontend). **Pendiente decidir** si esas tareas entran al Sprint 0.

## Documentación
| Documento | Estado |
|-----------|--------|
| 01 · Visión | v0.2 ✅ |
| 02 · Requisitos (funcionales y no funcionales) | ⏳ Esperando el documento de requisitos no funcionales y los diagramas anteriores |
| 03 · Dominio | Pendiente |
| 04 · Arquitectura | Pendiente — es el tema en el que más se quiere aprender; se escribirá en formato de enseñanza |
| 05 · Calidad | Pendiente |
| Backlog | v1.1 ✅ (10 épicas, 39 historias, 6 tareas técnicas) |

## Pendientes y riesgos
- 🔴 **Credenciales filtradas** en el historial público de git (MongoDB Atlas, Gmail y Google OAuth). Hay que rotarlas: solo puede hacerlo el dueño de las cuentas (tarea T-10.6, SCRUM-57).
- 🟠 El cluster de MongoDB actual está a nombre de otra persona; se reemplaza por PostgreSQL.
- 🟡 SonarQube Cloud usa el análisis automático y el gate por defecto ("Sonar way"), sin cobertura. Para exigir 90 % hay que pasar el análisis a CI (T-10.1).
- 🟡 Elegir la librería de componentes de React (candidatas: MUI y Mantine).
