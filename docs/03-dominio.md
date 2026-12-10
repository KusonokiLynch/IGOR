---
id: DOC-03
tipo: dominio
estado: borrador
version: 0.2
actualizado: 2026-12-08
resumen: "Glosario, 12 reglas del negocio, ciclos de vida (solicitud, proyecto, tarea, entregable) y modelo entidad-relación."
relacionados: [docs/esquema/esquema.sql, docs/esquema/README.md, docs/02-requisitos.md, docs/legado/informe-modelos.md]
---

# 03 · Modelo de dominio

> **Estado:** borrador v0.2 (2026-12-08) — v0.1 construida a partir del backlog y del rescate de los modelos del IGOR original ([informe-modelos](legado/informe-modelos.md)); v0.2 incorpora las decisiones del 2026-12-07 y el esquema validado ([esquema.sql](esquema/esquema.sql)). Las migraciones Flyway (T-10.2) parten de ese esquema; este documento explica **qué** se modela y **por qué**.

## 1. Lenguaje del dominio (glosario)

Un concepto, un nombre, en todas partes: visión, código, base de datos y pantallas. El IGOR original llamaba a lo mismo "petición", "permiso" y "documento" según el archivo; eso no se repite.

| Término | Significado | No confundir con |
|---|---|---|
| **Empresa cliente** | Organización que contrata a la agencia. Tiene uno o varios contactos. | Usuario de rol Cliente (la persona) |
| **Usuario** | Persona con cuenta en IGOR. Tiene **un** rol: Cliente, Trabajador, Supervisor o Director. | — |
| **Solicitud** | Pedido de una empresa cliente: un proyecto nuevo o un **cambio** sobre un proyecto existente. Se evalúa y, si se aprueba, origina el proyecto o el cambio. | "Petición" o "permiso" del original |
| **Proyecto** | Trabajo aprobado, con fechas, responsable (Supervisor) y equipo. Nace de una solicitud. | — |
| **Hito** | Etapa del proyecto con fecha objetivo. Es lo que ve el cliente. | Tarea |
| **Tarea** | Unidad de trabajo interno dentro de un hito, asignada a un trabajador. El cliente no la ve. | Hito |
| **Entregable** | Resultado que se le entrega al cliente dentro de un hito. Tiene versiones y revisiones. | "Documentación" o "documento" del original |
| **Versión** | Cada archivo subido para un entregable (v1, v2…). Las anteriores se conservan. | — |
| **Revisión** | La decisión sobre una versión: la interna del Supervisor o la del cliente. | — |
| **Evento de historial** | Registro inmutable de un cambio: quién, cuándo, qué cambió y por qué. | — |
| **KPI** | Indicador **calculado** a partir de los datos. Nunca se digita. | El "KPI" del original, calificado a mano de 1 a 5 |

## 2. Reglas del negocio (invariantes)

Son las reglas que el sistema **nunca** debe romper. Viven en el dominio (backend y base de datos), no en las pantallas.

1. Un usuario de rol **Cliente** pertenece exactamente a una empresa cliente; los demás roles no pertenecen a ninguna.
2. Solo se aprueba una solicitud que está **Recomendada**. Aprobar una de proyecto nuevo crea **un** proyecto vinculado (relación 1 a 0..1); aprobar una de cambio no crea proyecto.
3. Rechazar una solicitud, pausar o cancelar un proyecto exige un **motivo**, que queda en el historial.
4. La fecha final de un proyecto no es anterior a la de inicio; los hitos caen dentro de ese rango.
5. Un proyecto solo pasa a **En curso** si tiene fechas, al menos un hito y al menos un trabajador asignado.
6. Solo se asignan tareas a miembros del equipo del proyecto.
7. Un trabajador no marca su tarea como **Hecha**: eso lo hace el Supervisor.
8. El avance de un hito es el porcentaje de sus tareas hechas; un hito sin tareas tiene 0 %.
9. Un proyecto solo se **cierra** si todos sus hitos están completos y todos sus entregables aprobados.
10. Solo se suben entregables a proyectos **En curso**.
11. El cliente solo ve entregables **publicados** o **aprobados**, nunca borradores.
12. Los proyectos no se borran: se **cancelan**. El historial no se modifica ni se borra.

## 3. Ciclos de vida

### Solicitud

```mermaid
stateDiagram-v2
    [*] --> Nueva: Cliente la crea
    Nueva --> EnEvaluacion: Supervisor la toma
    EnEvaluacion --> InformacionSolicitada: Supervisor pide datos
    InformacionSolicitada --> EnEvaluacion: Cliente responde
    EnEvaluacion --> Recomendada: Supervisor recomienda
    EnEvaluacion --> Rechazada: Supervisor rechaza (motivo)
    Recomendada --> Aprobada: Director aprueba → crea proyecto
    Recomendada --> Rechazada: Director rechaza (motivo)
    Aprobada --> [*]
    Rechazada --> [*]
```

### Proyecto

```mermaid
stateDiagram-v2
    [*] --> Planificacion: se crea al aprobar la solicitud
    Planificacion --> EnCurso: fechas + hito + equipo
    EnCurso --> Pausado: motivo
    Pausado --> EnCurso
    EnCurso --> Cerrado: hitos completos y entregables aprobados
    Planificacion --> Cancelado: motivo
    EnCurso --> Cancelado: motivo
    Pausado --> Cancelado: motivo
    Cerrado --> [*]
    Cancelado --> [*]
```

### Tarea

```mermaid
stateDiagram-v2
    [*] --> PorHacer
    PorHacer --> EnCurso: Trabajador
    EnCurso --> EnRevision: Trabajador
    EnRevision --> EnCurso: Supervisor devuelve
    EnRevision --> Hecha: Supervisor aprueba
    Hecha --> [*]
```

### Entregable

```mermaid
stateDiagram-v2
    [*] --> RevisionInterna: Trabajador sube versión
    RevisionInterna --> Borrador: Supervisor devuelve
    Borrador --> RevisionInterna: nueva versión
    RevisionInterna --> Publicado: Supervisor aprueba
    Publicado --> Aprobado: Cliente aprueba
    Publicado --> CambiosSolicitados: Cliente pide cambios
    CambiosSolicitados --> RevisionInterna: nueva versión
    Aprobado --> [*]
```

## 4. Modelo de datos (PostgreSQL)

> **Fuente de verdad de columnas y restricciones:** [esquema.sql](esquema/esquema.sql), validado en PostgreSQL 18 (ver [esquema/README](esquema/README.md)). Aquí solo van las tablas, sus relaciones y el porqué; el diagrama muestra claves y columnas clave, no todas.

Criterios:
- Claves `bigint` generadas por la base de datos; nombres en `snake_case` y en singular.
- Fechas con zona horaria (`timestamptz`).
- Estados con `CHECK`, alineados con los ciclos de vida de arriba.
- **Nada de listas en columnas ni de valores derivados guardados:** los KPI, el avance, el código `SOL-0042` y la versión actual de un entregable se **calculan**.
- Reglas de **una fila** → `CHECK` en la base. Reglas que **cruzan tablas** (reglas 5, 6, 9 y 10) → servicio del dominio, en la misma transacción.

| Tabla | Para qué | Rescatado de |
|---|---|---|
| `empresa_cliente` | Empresas que contratan a la agencia | MER: Empresa |
| `usuario` | Personas con cuenta; `rol` es una columna | Usuario (todos los modelos) |
| `token_cuenta` | Enlaces de activación y recuperación (se guarda el hash) | Nuevo (HU-1.1, 1.2, 1.5) |
| `solicitud` | Pedidos de proyecto nuevo o de **cambio**, con prioridad y flujo de estados | "Peticiones", RF09 |
| `comentario` | Hilos en solicitudes, **tareas** y entregables (arco exclusivo) | "Añadir comentarios", RF11 |
| `archivo` | Metadatos de los archivos subidos ([ADR-0006](decisiones/0006-almacenamiento-archivos.md)) | Documento, Evidencias |
| `comentario_adjunto` | Archivos adjuntos a un comentario (incluida la evidencia de tareas) | HU-3.5, HU-5.3 |
| `proyecto` | Proyectos | Proyecto |
| `miembro_proyecto` | Equipo del proyecto (tabla puente) | Reemplaza ZonaTrabajo |
| `hito` | Etapas del proyecto | Cronograma |
| `tarea` | Trabajo interno por hito | Tarea |
| `entregable` | Resultados que se entregan al cliente | Documento / Documentación |
| `version_entregable` | Versiones de cada entregable | Versión |
| `revision_entregable` | Revisiones internas y del cliente | Nuevo (KPI "rondas de revisión") |
| `evento_historial` | Auditoría inmutable (un trigger bloquea `UPDATE` y `DELETE`); guarda el **motivo** de las decisiones | "Historial de cambios", HU-008 del T3 |
| `notificacion` | Avisos en la app y estado del correo | "Notifica a los usuarios" |
| `preferencia_notificacion` | Qué avisos llegan por correo (*Could*) | Nuevo (HU-9.3) |
| Vista `v_avance_hito` (y `v_kpi_*` con E8) | Avance y KPI calculados | Reemplazan los KPI manuales |

### Relaciones principales

- Una **empresa cliente** tiene muchos **usuarios** (rol Cliente) y muchas **solicitudes**.
- Una **solicitud** de proyecto nuevo origina como máximo un **proyecto**; una solicitud de **cambio** apunta a un proyecto existente.
- Un **proyecto** tiene muchos **miembros** (tabla puente con usuario) y muchos **hitos**.
- Un **hito** tiene muchas **tareas** y muchos **entregables**.
- Un **entregable** tiene muchas **versiones**; cada versión, muchas **revisiones**.
- Un **comentario** pertenece a **una** solicitud, tarea o entregable.
- Un **proyecto** tiene muchos **eventos de historial**.

### Diagrama entidad-relación

```mermaid
erDiagram
    EMPRESA_CLIENTE ||--o{ USUARIO : "tiene contactos"
    EMPRESA_CLIENTE ||--o{ SOLICITUD : "crea"
    USUARIO ||--o{ TOKEN_CUENTA : "recibe"
    USUARIO ||--o{ SOLICITUD : "registra"
    USUARIO |o--o{ SOLICITUD : "evalua"
    SOLICITUD ||--o| PROYECTO : "origina"
    PROYECTO |o--o{ SOLICITUD : "recibe cambios"
    EMPRESA_CLIENTE ||--o{ PROYECTO : "es duena de"
    USUARIO ||--o{ PROYECTO : "es responsable"
    PROYECTO ||--o{ MIEMBRO_PROYECTO : "tiene"
    USUARIO ||--o{ MIEMBRO_PROYECTO : "participa"
    PROYECTO ||--o{ HITO : "se divide en"
    HITO ||--o{ TAREA : "contiene"
    USUARIO |o--o{ TAREA : "asignada a"
    HITO ||--o{ ENTREGABLE : "contiene"
    ENTREGABLE ||--|{ VERSION_ENTREGABLE : "versiona"
    VERSION_ENTREGABLE ||--|| ARCHIVO : "usa"
    VERSION_ENTREGABLE ||--o{ REVISION_ENTREGABLE : "recibe"
    USUARIO ||--o{ REVISION_ENTREGABLE : "revisa"
    SOLICITUD |o--o{ COMENTARIO : "hilo"
    TAREA |o--o{ COMENTARIO : "hilo y evidencia"
    ENTREGABLE |o--o{ COMENTARIO : "hilo"
    USUARIO ||--o{ COMENTARIO : "escribe"
    COMENTARIO ||--o{ COMENTARIO_ADJUNTO : "adjunta"
    ARCHIVO ||--o| COMENTARIO_ADJUNTO : "es"
    PROYECTO |o--o{ EVENTO_HISTORIAL : "registra"
    USUARIO ||--o{ EVENTO_HISTORIAL : "actor"
    USUARIO ||--o{ NOTIFICACION : "recibe"
    USUARIO ||--o{ PREFERENCIA_NOTIFICACION : "configura"

    EMPRESA_CLIENTE {
        bigint id PK
        varchar nit UK
    }
    USUARIO {
        bigint id PK
        varchar correo UK "unico sin importar mayusculas"
        varchar rol "CLIENTE|TRABAJADOR|SUPERVISOR|DIRECTOR"
        varchar estado
        bigint empresa_cliente_id FK "solo rol CLIENTE"
    }
    TOKEN_CUENTA {
        bigint id PK
        bigint usuario_id FK
        char token_hash UK
    }
    SOLICITUD {
        bigint id PK
        bigint empresa_cliente_id FK
        bigint creada_por FK
        bigint evaluador_id FK
        varchar tipo "PROYECTO_NUEVO|CAMBIO"
        bigint proyecto_afectado_id FK "solo CAMBIO"
        smallint urgencia_cliente "1..3"
        smallint prioridad "1..3, la fija el Supervisor"
        varchar estado
    }
    PROYECTO {
        bigint id PK
        bigint solicitud_id FK "UNIQUE"
        bigint empresa_cliente_id FK
        bigint responsable_id FK
        smallint prioridad
        varchar estado
    }
    MIEMBRO_PROYECTO {
        bigint proyecto_id PK, FK
        bigint usuario_id PK, FK
    }
    HITO {
        bigint id PK
        bigint proyecto_id FK
        smallint orden "UNIQUE por proyecto"
    }
    TAREA {
        bigint id PK
        bigint hito_id FK
        bigint asignado_a FK
        smallint prioridad
        varchar estado "POR_HACER|EN_CURSO|EN_REVISION|HECHA"
    }
    ENTREGABLE {
        bigint id PK
        bigint hito_id FK
        varchar estado
    }
    VERSION_ENTREGABLE {
        bigint id PK
        bigint entregable_id FK
        int numero "UNIQUE por entregable"
        bigint archivo_id FK
    }
    REVISION_ENTREGABLE {
        bigint id PK
        bigint version_id FK
        bigint revisor_id FK
        varchar tipo "INTERNA|CLIENTE"
        varchar resultado
    }
    ARCHIVO {
        bigint id PK
        varchar ruta_almacenamiento UK
    }
    COMENTARIO {
        bigint id PK
        bigint autor_id FK
        bigint solicitud_id FK "exactamente uno"
        bigint tarea_id FK "de los tres"
        bigint entregable_id FK "padres"
        boolean interno
    }
    COMENTARIO_ADJUNTO {
        bigint comentario_id PK, FK
        bigint archivo_id PK, FK
    }
    EVENTO_HISTORIAL {
        bigint id PK
        bigint actor_id FK
        bigint proyecto_id FK
        varchar accion
        text motivo "obligatorio al rechazar, pausar o cancelar"
    }
    NOTIFICACION {
        bigint id PK
        bigint destinatario_id FK
        varchar estado_correo
    }
    PREFERENCIA_NOTIFICACION {
        bigint usuario_id PK, FK
        varchar tipo PK
    }
```

## 5. Decisiones frente al modelo original

| Original | Nuevo | Por qué |
|---|---|---|
| Roles como subclases o tablas separadas | `rol` como columna de `usuario` | El rol de una persona puede cambiar (HU-1.6); con herencia sería imposible sin borrar y recrear |
| "Serial del proyecto" pedido para entrar | Se elimina | La autorización va por rol y pertenencia, no por conocer un código |
| KPI en una tabla, digitados | Vistas SQL | Un valor derivado guardado a mano termina contradiciendo los datos reales |
| Acciones de cada rol como columnas (`GestionarKPI LIST`) | Matriz de autorización en [02-requisitos](02-requisitos.md) | Los permisos no son datos del modelo |
| Listas dentro de columnas | Tablas puente (`miembro_proyecto`, `comentario_adjunto`) | Primera forma normal; claves foráneas que la BD puede validar |
| La misma relación usuario–proyecto guardada en 3 sitios (app construida) | Una sola tabla `miembro_proyecto` | Una sola fuente de verdad |
| Borrado de proyectos | Estado `CANCELADO` con motivo en el historial | Se conserva el historial |
| `Tarea.evidencias` como lista | Comentario interno de la tarea + `comentario_adjunto` | Se reutilizan tablas que ya existen |
| Motivos en columnas de cada tabla | `evento_historial.motivo`, exigido por `CHECK` | Un solo lugar para el porqué de cada decisión, inmutable |

## 6. Decisiones del 2026-12-07

Los cuatro huecos que quedaban abiertos (ver [legado §5](legado/README.md)):

- **Prioridad:** de 1 (baja) a 3 (alta). El cliente indica la urgencia (`urgencia_cliente`), el Supervisor fija la `prioridad` al evaluar y el proyecto la hereda; las tareas tienen la suya. Se guarda como número para que ordenar funcione directo.
- **Solicitud de cambio (HU-3.8):** es una `solicitud` con `tipo = CAMBIO` que apunta al proyecto. Sigue el mismo flujo de evaluación; al aprobarse **no** crea un proyecto nuevo.
- **Evidencia en tareas (HU-5.3):** al enviar a revisión, el Trabajador deja un comentario obligatorio con adjuntos opcionales.
- **Motivo obligatorio (regla 3):** vive en `evento_historial.motivo`; la base rechaza un rechazo, una pausa o una cancelación sin motivo.

Antes se habían decidido: recursos no humanos **fuera del MVP**; documento de identidad **incluido**. El almacenamiento de archivos sigue en [ADR-0006](decisiones/0006-almacenamiento-archivos.md) (propuesta).
