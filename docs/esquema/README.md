---
id: ESQUEMA
tipo: esquema
estado: borrador
version: 0.1
actualizado: 2026-12-08
resumen: "Esquema físico de PostgreSQL del MVP (17 tablas + v_avance_hito), validado en PostgreSQL 18.7 (Docker, misma versión que Neon) con 25 casos de prueba de restricciones."
relacionados: [docs/03-dominio.md, docs/esquema/esquema.sql, docs/esquema/pruebas.sql, aprendizaje/arquitectura/02-esquema-fisico.md]
---

# Esquema de la base de datos

| Archivo | Qué es |
|---|---|
| [esquema.sql](esquema.sql) | El **diseño** completo del MVP, comentado. Es la fuente de verdad de columnas, tipos y restricciones. |
| [pruebas.sql](pruebas.sql) | 25 casos que intentan romper las reglas (y algunos válidos que deben pasar). |

El **porqué** del modelo (glosario, reglas, ciclos de vida, diagrama ER) está en [03-dominio](../03-dominio.md). Cómo se llegó a este esquema, explicado paso a paso, en la [lección 2](../../aprendizaje/arquitectura/02-esquema-fisico.md).

## De diseño a migraciones

Este archivo **no** se ejecuta tal cual en producción. En T-10.2 (Jira SCRUM-53) se parte en migraciones de Flyway, y cada una se crea cuando su épica arranca:

| Migración | Épica | Tablas |
|---|---|---|
| V1 | E1 Cuentas + E2 Clientes (Sprint 0) | `empresa_cliente`, `usuario`, `token_cuenta` |
| V2 | E3 Solicitudes (+ E7 Historial) | `archivo`, `solicitud`, `comentario`, `comentario_adjunto`, `evento_historial` |
| V3 | E4 Proyectos | `proyecto`, `miembro_proyecto`, `hito` |
| V4 | E5 Tareas | `tarea`, `v_avance_hito`; `comentario.tarea_id` |
| V5 | E6 Entregables | `entregable`, `version_entregable`, `revision_entregable`; `comentario.entregable_id` |
| V6 | E9 Notificaciones | `notificacion`, `preferencia_notificacion` |

Una migración ya aplicada **nunca se edita**: cualquier cambio posterior es una migración nueva.

## Validación

El 2026-12-08 se corrió primero en PostgreSQL 17.2 embebido y después en **PostgreSQL 18.7 en Docker** (`postgres:18`, la misma versión que Neon). En los dos el DDL corre sin errores y pasan los 25 casos de [pruebas.sql](pruebas.sql). La prueba encontró un error real, que ya está corregido: un `CHECK` con `length(trim(motivo)) > 0` dejaba pasar un motivo **NULL** (ver la lección 2, punto 6).

En T-10.2 estos casos se convierten en tests de integración con Testcontainers, que corren en CI contra las migraciones reales.
