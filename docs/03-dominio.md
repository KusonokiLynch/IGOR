# 03 · Modelo de dominio

> **Estado:** borrador v0.1 (2026-12-04) — construido a partir del backlog y del rescate de los modelos del IGOR original ([informe-modelos](legado/informe-modelos.md)). El esquema definitivo lo dan las migraciones Flyway (T-10.2); este documento explica **qué** se modela y **por qué**.

## 1. Lenguaje del dominio (glosario)

Un concepto, un nombre, en todas partes: visión, código, base de datos y pantallas. El IGOR original llamaba a lo mismo "petición", "permiso" y "documento" según el archivo; eso no se repite.

| Término | Significado | No confundir con |
|---|---|---|
| **Empresa cliente** | Organización que contrata a la agencia. Tiene uno o varios contactos. | Usuario de rol Cliente (la persona) |
| **Usuario** | Persona con cuenta en IGOR. Tiene **un** rol: Cliente, Trabajador, Supervisor o Director. | — |
| **Solicitud** | Pedido de una empresa cliente para que la agencia haga un trabajo. Se evalúa y, si se aprueba, origina un proyecto. | "Petición" o "permiso" del original |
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
2. Solo se aprueba una solicitud que está **Recomendada**; aprobarla crea **un** proyecto vinculado (relación 1 a 0..1).
3. Rechazar una solicitud, pausar o cancelar un proyecto exige un **motivo**.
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

## 4. Modelo de datos propuesto (PostgreSQL)

Criterios:
- Claves `bigint` generadas por la base de datos; nombres en `snake_case` y en singular.
- Fechas con zona horaria (`timestamptz`).
- Estados con `CHECK`, alineados con los ciclos de vida de arriba.
- **Nada de listas en columnas ni de valores derivados guardados:** los KPI y el avance son **vistas o consultas**.

| Tabla | Para qué | Rescatado de |
|---|---|---|
| `empresa_cliente` | Empresas que contratan a la agencia | MER: Empresa |
| `usuario` | Personas con cuenta; `rol` es una columna | Usuario (todos los modelos) |
| `token_cuenta` | Enlaces de activación y recuperación (se guarda el hash) | Nuevo (HU-1.1, 1.2, 1.5) |
| `solicitud` | Pedidos de los clientes con su flujo de estados | "Peticiones" |
| `comentario` | Hilos de conversación en solicitudes y entregables | "Añadir comentarios" |
| `archivo` | Metadatos de los archivos subidos | Documento, Evidencias |
| `comentario_adjunto` | Archivos adjuntos a un comentario | HU-3.5 |
| `proyecto` | Proyectos, con código legible `PRY-0001` | Proyecto (serialProyecto → código) |
| `miembro_proyecto` | Equipo del proyecto (tabla puente) | Reemplaza ZonaTrabajo |
| `hito` | Etapas del proyecto | Cronograma |
| `tarea` | Trabajo interno por hito | Tarea |
| `entregable` | Resultados que se entregan al cliente | Documento / Documentación |
| `version_entregable` | Versiones de cada entregable | Versión |
| `revision_entregable` | Revisiones internas y del cliente | Nuevo (KPI "rondas de revisión") |
| `recurso`, `proyecto_recurso` | Recursos no humanos con cantidad — **pendiente de decisión** | Modelo relacional 03 |
| `evento_historial` | Auditoría inmutable (solo `INSERT`) | "Historial de cambios" |
| `notificacion` | Avisos en la app y estado del correo | "Notifica a los usuarios" |
| `preferencia_notificacion` | Qué avisos llegan por correo (*Could*) | Nuevo (HU-9.3) |
| Vistas `v_kpi_*`, `v_avance_hito` | KPI y avance calculados | Reemplazan los KPI manuales |

### Relaciones principales

- Una **empresa cliente** tiene muchos **usuarios** (rol Cliente) y muchas **solicitudes**.
- Una **solicitud** origina como máximo un **proyecto**.
- Un **proyecto** tiene muchos **miembros** (tabla puente con usuario) y muchos **hitos**.
- Un **hito** tiene muchas **tareas** y muchos **entregables**.
- Un **entregable** tiene muchas **versiones**; cada versión, muchas **revisiones**.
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
    EMPRESA_CLIENTE ||--o{ PROYECTO : "es duena de"
    USUARIO ||--o{ PROYECTO : "es responsable"
    PROYECTO ||--o{ MIEMBRO_PROYECTO : "tiene"
    USUARIO ||--o{ MIEMBRO_PROYECTO : "participa"
    PROYECTO ||--o{ HITO : "se divide en"
    HITO ||--o{ TAREA : "contiene"
    USUARIO |o--o{ TAREA : "asignada a"
    HITO ||--o{ ENTREGABLE : "contiene"
    ENTREGABLE ||--|{ VERSION_ENTREGABLE : "versiona"
    VERSION_ENTREGABLE }o--|| ARCHIVO : "usa"
    VERSION_ENTREGABLE ||--o{ REVISION_ENTREGABLE : "recibe"
    USUARIO ||--o{ REVISION_ENTREGABLE : "revisa"
    SOLICITUD ||--o{ COMENTARIO : "hilo"
    ENTREGABLE ||--o{ COMENTARIO : "hilo"
    USUARIO ||--o{ COMENTARIO : "escribe"
    COMENTARIO ||--o{ COMENTARIO_ADJUNTO : "adjunta"
    ARCHIVO ||--o{ COMENTARIO_ADJUNTO : "es"
    PROYECTO ||--o{ PROYECTO_RECURSO : "usa"
    RECURSO ||--o{ PROYECTO_RECURSO : "asignado"
    PROYECTO |o--o{ EVENTO_HISTORIAL : "registra"
    USUARIO ||--o{ EVENTO_HISTORIAL : "actor"
    USUARIO ||--o{ NOTIFICACION : "recibe"
    USUARIO ||--o{ PREFERENCIA_NOTIFICACION : "configura"

    EMPRESA_CLIENTE {
        bigint id PK
        varchar razon_social
        varchar nit UK
        varchar telefono
        varchar correo_contacto
        boolean activa
        timestamptz creada_en
    }
    USUARIO {
        bigint id PK
        varchar nombre_completo
        varchar correo UK
        varchar tipo_documento
        varchar numero_documento
        varchar password_hash
        varchar rol "CLIENTE|TRABAJADOR|SUPERVISOR|DIRECTOR"
        varchar estado "PENDIENTE_ACTIVACION|ACTIVA|DESACTIVADA"
        varchar especialidad
        bigint empresa_cliente_id FK "solo rol CLIENTE"
        smallint intentos_fallidos
        timestamptz bloqueado_hasta
        timestamptz creado_en
    }
    TOKEN_CUENTA {
        bigint id PK
        bigint usuario_id FK
        varchar tipo "ACTIVACION|RECUPERACION"
        varchar token_hash UK
        timestamptz expira_en
        timestamptz usado_en
    }
    SOLICITUD {
        bigint id PK
        varchar codigo UK "SOL-0042"
        bigint empresa_cliente_id FK
        bigint creada_por FK
        bigint evaluador_id FK
        bigint decidida_por FK
        varchar titulo
        text descripcion
        varchar tipo
        smallint prioridad_cliente
        date fecha_deseada
        varchar estado
        text alcance
        smallint estimacion_semanas
        text motivo_rechazo
        timestamptz creada_en
        timestamptz evaluada_en
        timestamptz decidida_en
    }
    PROYECTO {
        bigint id PK
        varchar codigo UK "PRY-0001"
        bigint solicitud_id FK "UNIQUE"
        bigint empresa_cliente_id FK
        bigint responsable_id FK
        varchar nombre
        text descripcion
        date fecha_inicio
        date fecha_fin
        varchar estado
        smallint prioridad
        text motivo_cancelacion
        timestamptz cerrado_en
    }
    MIEMBRO_PROYECTO {
        bigint proyecto_id PK, FK
        bigint usuario_id PK, FK
        timestamptz asignado_en
    }
    HITO {
        bigint id PK
        bigint proyecto_id FK
        varchar nombre
        date fecha_objetivo
        smallint orden
        timestamptz completado_en
    }
    TAREA {
        bigint id PK
        bigint hito_id FK
        bigint asignado_a FK
        bigint creada_por FK
        varchar titulo
        text descripcion
        varchar estado "POR_HACER|EN_CURSO|EN_REVISION|HECHA"
        smallint prioridad
        date fecha_limite
        timestamptz completada_en
    }
    ENTREGABLE {
        bigint id PK
        bigint hito_id FK
        varchar titulo
        varchar estado
        int version_actual
        bigint aprobado_por FK
        timestamptz aprobado_en
    }
    VERSION_ENTREGABLE {
        bigint id PK
        bigint entregable_id FK
        int numero "UNIQUE con entregable_id"
        bigint archivo_id FK
        bigint subida_por FK
        text notas
        timestamptz subida_en
    }
    REVISION_ENTREGABLE {
        bigint id PK
        bigint version_id FK
        bigint revisor_id FK
        varchar tipo "INTERNA|CLIENTE"
        varchar resultado
        text comentario
        timestamptz revisado_en
    }
    ARCHIVO {
        bigint id PK
        varchar nombre_original
        varchar tipo_mime
        bigint tamano_bytes
        varchar ruta_almacenamiento
        char sha256
        bigint subido_por FK
        timestamptz subido_en
    }
    COMENTARIO {
        bigint id PK
        bigint autor_id FK
        bigint solicitud_id FK
        bigint entregable_id FK
        text cuerpo
        boolean interno
        timestamptz creado_en
    }
    COMENTARIO_ADJUNTO {
        bigint comentario_id PK, FK
        bigint archivo_id PK, FK
    }
    RECURSO {
        bigint id PK
        varchar codigo UK
        varchar nombre
        varchar tipo
        int cantidad_total
        varchar estado
    }
    PROYECTO_RECURSO {
        bigint proyecto_id PK, FK
        bigint recurso_id PK, FK
        int cantidad
        date desde
        date hasta
    }
    EVENTO_HISTORIAL {
        bigint id PK
        bigint actor_id FK
        bigint proyecto_id FK
        varchar entidad_tipo
        bigint entidad_id
        varchar accion
        jsonb valor_anterior
        jsonb valor_nuevo
        boolean visible_cliente
        timestamptz ocurrido_en
    }
    NOTIFICACION {
        bigint id PK
        bigint destinatario_id FK
        varchar tipo
        varchar titulo
        varchar enlace
        timestamptz leida_en
        varchar estado_correo
        smallint intentos_correo
        timestamptz creada_en
    }
    PREFERENCIA_NOTIFICACION {
        bigint usuario_id PK, FK
        varchar tipo PK
        boolean por_correo
    }
```

## 5. Decisiones frente al modelo original

| Original | Nuevo | Por qué |
|---|---|---|
| Roles como subclases o tablas separadas | `rol` como columna de `usuario` | El rol de una persona puede cambiar (HU-1.6); con herencia sería imposible sin borrar y recrear |
| "Serial del proyecto" pedido para entrar | `codigo` solo para mostrar | La autorización va por rol y pertenencia, no por conocer un código |
| KPI en una tabla, digitados | Vistas SQL | Un valor derivado guardado a mano termina contradiciendo los datos reales |
| Acciones de cada rol como columnas (`GestionarKPI LIST`) | Matriz de autorización en [02-requisitos](02-requisitos.md) | Los permisos no son datos del modelo |
| Listas dentro de columnas | Tablas puente (`miembro_proyecto`, `proyecto_recurso`) | Primera forma normal; claves foráneas que la BD puede validar |
| La misma relación usuario–proyecto guardada en 3 sitios (app construida) | Una sola tabla `miembro_proyecto` | Una sola fuente de verdad |
| Borrado de proyectos | Estado `CANCELADO` con motivo | Se conserva el historial |

## 6. Pendiente de decidir

- **Prioridad** en solicitud, proyecto y tarea (recomendado). Ya está prevista en el modelo (`prioridad_cliente`, `prioridad`).
- **Recursos no humanos** (`recurso`, `proyecto_recurso`): agregarlos al backlog o quitarlos de la visión.
- **Tipo y número de documento de identidad** del usuario: útil en Colombia, pero ninguna historia lo pide.
- **Almacenamiento de los archivos**: el disco de Render se borra en cada despliegue; se decide con un ADR antes de E6.
