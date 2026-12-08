---
id: DOC-01
tipo: vision
estado: aprobado
version: 0.3
actualizado: 2026-12-04
resumen: "Problema, propuesta, roles, alcance del MVP, indicadores, restricciones y riesgos."
relacionados: [docs/02-requisitos.md, docs/historias/backlog.md, docs/legado/README.md]
---

# 01 · Visión del producto

> **Estado:** v0.3 — preguntas de alcance resueltas (2026-12-04); riesgos y criterios de éxito rescatados del acta original.

## 1. El problema

Las empresas pequeñas de software, como agencias, consultoras o áreas de TI internas, reciben pedidos de sus clientes por correo, WhatsApp, llamadas o reuniones. Con eso:

- **Las solicitudes se pierden** o nadie sabe en qué estado van.
- **El cliente no sabe cómo va su proyecto** y tiene que preguntar a cada rato.
- **Los entregables y documentos quedan regados** en correos y carpetas, sin versiones.
- **El director no tiene datos** para saber qué proyectos van atrasados, quién está sobrecargado o cuánto se tarda el equipo en responder.

## 2. La propuesta

**IGOR es una plataforma web donde una empresa de software gestiona con sus clientes todo el ciclo de vida de sus proyectos, desde la primera solicitud hasta el cierre.**

```mermaid
flowchart LR
    A[Solicitud<br/>del cliente] --> B[Evaluación<br/>de viabilidad]
    B -->|aprobada| C[Proyecto]
    B -->|rechazada| X[Cerrada con<br/>justificación]
    C --> D[Planificación<br/>hitos, tareas, equipo]
    D --> E[Ejecución<br/>tareas y entregables]
    E --> F[Revisión del cliente]
    F -->|cambios| E
    F -->|aprobado| G[Cierre<br/>y reporte final]
```

En cada etapa queda un **historial** de quién hizo qué y cuándo, y los **KPI** se calculan solos a partir de esos datos, sin tener que digitarlos a mano.

## 3. Usuarios y roles

| Rol | Quién es | Qué hace en IGOR |
|-----|----------|------------------|
| **Cliente** | La persona de la empresa que encarga el trabajo | Crea solicitudes, sigue el avance de sus proyectos, revisa y aprueba entregables, comenta |
| **Trabajador** | Desarrollador, diseñador, analista | Ve sus tareas, registra avances, sube entregables |
| **Supervisor** | Líder técnico o jefe de proyecto | Evalúa solicitudes, planifica proyectos, asigna el equipo, revisa entregables antes de que los vea el cliente |
| **Director** | Gerente o dueño de la empresa | Administra usuarios y clientes, aprueba los proyectos evaluados, ve reportes y KPI de toda la operación |

> **No hay registro público abierto.** Un Director crea la empresa cliente e invita a sus contactos por correo; cada contacto activa su cuenta desde la invitación y queda con rol Cliente. Los roles internos (Trabajador, Supervisor y Director) también los asigna un Director. Así nadie puede crearse una cuenta con permisos que no le corresponden.

## 4. Alcance

### MVP (versión 1)

| Módulo | Incluye |
|--------|---------|
| **Acceso** | Login, activación de cuenta por invitación, recuperar contraseña, permisos por rol |
| **Clientes** | Empresas cliente y sus contactos |
| **Solicitudes** | Crear, evaluar, aprobar o rechazar, con estados y comentarios |
| **Proyectos** | Creados a partir de una solicitud aprobada, con hitos, fechas y equipo asignado |
| **Tareas** | Tareas por hito, asignadas a trabajadores, con estado y avance |
| **Entregables** | Subir archivos por versión, revisión interna y aprobación del cliente |
| **Historial** | Registro automático de cambios en solicitudes, proyectos y entregables |
| **Reportes** | Panel con KPI y exportación a PDF |
| **Notificaciones** | Correos en los eventos clave (solicitud evaluada, entregable listo para revisar, etc.) |

### Fuera del MVP (más adelante)

- Facturación y cotizaciones
- Chat en tiempo real
- Integración con Gmail o calendarios
- App móvil
- Varias empresas en la misma instalación (multi-tenant)
- Traducción a otros idiomas (solo español en el MVP)
- Recursos materiales con cantidad (licencias, ambientes, equipos)

## 5. Qué se conserva del IGOR original

| Del original | En el nuevo |
|--------------|-------------|
| Peticiones | **Solicitudes**, con un flujo de estados claro |
| KPI registrados a mano | **KPI calculados** a partir de los datos reales |
| Documentación y documentos (dos módulos que se cruzaban) | Un único módulo de **Entregables** con versiones |
| Cronograma (eventos) | **Hitos y tareas** del proyecto |
| Recursos | **Equipo asignado** al proyecto (los recursos materiales quedan fuera del MVP) |
| Historial de cambios | **Historial automático** (auditoría) |
| Reportes PDF | **Reportes** con KPI y PDF |
| 4 roles | Los mismos 4, con responsabilidades bien separadas |

## 6. Indicadores de éxito del producto

- **Tiempo de respuesta a una solicitud:** desde que se crea hasta que se evalúa.
- **Proyectos a tiempo:** porcentaje de proyectos cerrados antes de su fecha final.
- **Ciclo de revisión:** cuántas rondas de cambios necesita un entregable hasta que el cliente lo aprueba.
- **Carga del equipo:** tareas abiertas por trabajador.

## 7. Restricciones

- Lo desarrolla una sola persona, con apoyo de IA.
- Infraestructura gratuita: Render, Neon y Vercel (ver [04-arquitectura](04-arquitectura.md)).
- Calidad exigida por el Quality Gate de SonarQube Cloud: cobertura ≥ 90 % y duplicación < 1 % (ver [05-calidad](05-calidad.md)).

## 8. Decisiones de alcance (2026-12-04)

| Pregunta | Decisión |
|----------|----------|
| ¿Para quién es primero? | **Agencias y consultoras de software que atienden clientes externos.** El portal del cliente es el diferencial. |
| ¿Entran las tareas en el MVP? | **Sí.** El equipo trabaja con tareas dentro de cada hito. |
| ¿Qué ve el cliente? | **Solo hitos, porcentaje de avance y entregables.** Las tareas internas no se le muestran. |
| ¿Quién convierte una solicitud en proyecto? | **Dos pasos:** el Supervisor evalúa y recomienda, y el Director aprueba. |
| ¿Registro público? | **No.** Las cuentas de cliente se crean por invitación del Director. |

## 9. Riesgos

Rescatados del acta de constitución del IGOR original y reescritos para el contexto actual.

| Riesgo | Mitigación |
|--------|------------|
| Poca disponibilidad del único desarrollador (en el original: "carga académica") | Sprints cortos y backlog priorizado (Must, Should, Could) |
| Cambios de alcance (en el original: "cambios frecuentes de requisitos") | Visión congelada para el MVP; cada cambio de fondo queda en un ADR |
| Límites de los planes gratuitos: arranque en frío de Render, cómputo y almacenamiento de Neon | ADR 0004, estado de "conectando" en el frontend, límite de tamaño de archivos |
| Curva de aprendizaje de React y de arquitectura | Guías en `docs/aprendizaje/` y lecciones por decisión |
| El Quality Gate exigente frena el avance | Tests desde la primera historia y componentes compartidos |

## 10. Criterios de éxito del proyecto

- MVP desplegado con las historias *Must* de E1 a E6 cumplidas.
- Quality Gate de SonarQube en verde en `main`.
- Cero defectos bloqueantes abiertos.
