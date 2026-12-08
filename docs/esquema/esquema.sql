-- =====================================================================
-- IGOR · Esquema de la base de datos (PostgreSQL 17)
-- =====================================================================
-- Estado: borrador v0.1 (2026-12-07). Diseño completo del MVP.
--
-- Este archivo es el DISEÑO, no la migración. En T-10.2 se parte en
-- migraciones de Flyway, una por épica, que se crean cuando la épica
-- arranca (V1 = cuentas, V2 = solicitudes...). Así la base crece con
-- el producto y nunca tiene tablas que el código todavía no usa.
--
-- Convenciones (ver docs/03-dominio.md §4):
--   * snake_case y singular; clave primaria "id"; clave foránea "<tabla>_id"
--     o un nombre de rol cuando aclara más ("responsable_id", "asignado_a").
--   * Claves bigint generadas por la base (identity).
--   * Fechas con zona horaria: timestamptz. Fechas de calendario: date.
--   * Estados como varchar + CHECK con los valores del ciclo de vida.
--   * Nada de valores derivados guardados: se calculan (vistas o consultas).
--   * Reglas que involucran UNA fila  -> CHECK en la base.
--     Reglas que cruzan VARIAS tablas -> servicio del dominio (backend),
--     dentro de la misma transacción.
-- =====================================================================


-- =====================================================================
-- E1 · Acceso y cuentas  +  E2 · Clientes      -> migración V1 (Sprint 0)
-- =====================================================================

CREATE TABLE empresa_cliente (
    id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    razon_social     varchar(150) NOT NULL,
    -- Texto, no número: el NIT lleva guion y dígito de verificación.
    nit              varchar(20)  NOT NULL UNIQUE,
    telefono         varchar(30),
    correo_contacto  varchar(254),
    activa           boolean      NOT NULL DEFAULT true,
    creada_en        timestamptz  NOT NULL DEFAULT now()
);

CREATE TABLE usuario (
    id                  bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_completo     varchar(150) NOT NULL,
    correo              varchar(254) NOT NULL,
    tipo_documento      varchar(5)   NOT NULL
        CHECK (tipo_documento IN ('CC', 'CE', 'TI', 'PAS', 'NIT')),
    -- Texto: un entero pierde los ceros a la izquierda (error del original).
    numero_documento    varchar(20)  NOT NULL,
    -- Nulo hasta que la persona activa su cuenta y elige contraseña (HU-1.2).
    password_hash       varchar(100),
    -- El rol es una COLUMNA, no una tabla por rol (lección 1, punto 4).
    rol                 varchar(12)  NOT NULL
        CHECK (rol IN ('CLIENTE', 'TRABAJADOR', 'SUPERVISOR', 'DIRECTOR')),
    estado              varchar(22)  NOT NULL DEFAULT 'PENDIENTE_ACTIVACION'
        CHECK (estado IN ('PENDIENTE_ACTIVACION', 'ACTIVA', 'DESACTIVADA')),
    especialidad        varchar(80),
    empresa_cliente_id  bigint REFERENCES empresa_cliente (id),
    intentos_fallidos   smallint     NOT NULL DEFAULT 0 CHECK (intentos_fallidos >= 0),
    bloqueado_hasta     timestamptz,
    creado_en           timestamptz  NOT NULL DEFAULT now(),

    -- Regla 1: un Cliente pertenece a exactamente una empresa; los demás roles a ninguna.
    CONSTRAINT usuario_empresa_solo_cliente
        CHECK ((rol = 'CLIENTE') = (empresa_cliente_id IS NOT NULL)),
    -- Una cuenta activa siempre tiene contraseña.
    CONSTRAINT usuario_activa_con_password
        CHECK (estado <> 'ACTIVA' OR password_hash IS NOT NULL),
    CONSTRAINT usuario_documento_unico UNIQUE (tipo_documento, numero_documento)
);
-- El correo es único sin importar mayúsculas: Ana@x.co y ana@x.co son la misma persona.
CREATE UNIQUE INDEX usuario_correo_unico ON usuario (lower(correo));
CREATE INDEX usuario_empresa_idx ON usuario (empresa_cliente_id);

CREATE TABLE token_cuenta (
    id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    usuario_id  bigint      NOT NULL REFERENCES usuario (id),
    tipo        varchar(12) NOT NULL CHECK (tipo IN ('ACTIVACION', 'RECUPERACION')),
    -- Se guarda el HASH del token, nunca el token: si la base se filtra,
    -- los enlaces de los correos no sirven (RNF de seguridad).
    token_hash  char(64)    NOT NULL UNIQUE,
    expira_en   timestamptz NOT NULL,
    usado_en    timestamptz,
    creado_en   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX token_cuenta_usuario_idx ON token_cuenta (usuario_id);


-- =====================================================================
-- Archivos y comentarios (compartidos por E3, E5 y E6)  -> migración V2
-- =====================================================================

-- Solo METADATOS. El archivo vive en el almacén de objetos (ADR 0006).
CREATE TABLE archivo (
    id                   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    nombre_original      varchar(255) NOT NULL,
    tipo_mime            varchar(100) NOT NULL,
    -- 25 MB como máximo por archivo (E6).
    tamano_bytes         bigint       NOT NULL CHECK (tamano_bytes BETWEEN 1 AND 26214400),
    ruta_almacenamiento  varchar(500) NOT NULL UNIQUE,
    sha256               char(64)     NOT NULL,
    subido_por           bigint       NOT NULL REFERENCES usuario (id),
    subido_en            timestamptz  NOT NULL DEFAULT now()
);


-- =====================================================================
-- E3 · Solicitudes                                     -> migración V2
-- =====================================================================

CREATE TABLE solicitud (
    id                    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- El código visible (SOL-0042) NO se guarda: es el id formateado.
    -- Guardarlo sería una segunda fuente de verdad del mismo dato.
    empresa_cliente_id    bigint       NOT NULL REFERENCES empresa_cliente (id),
    creada_por            bigint       NOT NULL REFERENCES usuario (id),
    evaluador_id          bigint       REFERENCES usuario (id),
    decidida_por          bigint       REFERENCES usuario (id),
    -- Hueco 3 (decidido 2026-12-07): una solicitud puede pedir un proyecto
    -- nuevo o un CAMBIO sobre un proyecto existente. Mismo flujo de evaluación.
    tipo                  varchar(15)  NOT NULL DEFAULT 'PROYECTO_NUEVO'
        CHECK (tipo IN ('PROYECTO_NUEVO', 'CAMBIO')),
    proyecto_afectado_id  bigint,      -- FK se agrega abajo: proyecto aún no existe
    categoria             varchar(30)  NOT NULL
        CHECK (categoria IN ('SITIO_WEB', 'APP_MOVIL', 'BRANDING', 'CONTENIDO', 'CAMPANA', 'OTRO')),
    titulo                varchar(150) NOT NULL,
    descripcion           text         NOT NULL CHECK (length(trim(descripcion)) > 0),
    fecha_deseada         date,
    -- Hueco 1 (decidido 2026-12-07): el cliente indica la urgencia y el
    -- Supervisor fija la prioridad al evaluar. 1 = baja, 2 = media, 3 = alta.
    -- Número y no texto para que ORDER BY prioridad DESC ordene bien.
    urgencia_cliente      smallint     NOT NULL DEFAULT 2 CHECK (urgencia_cliente BETWEEN 1 AND 3),
    prioridad             smallint     CHECK (prioridad BETWEEN 1 AND 3),
    estado                varchar(25)  NOT NULL DEFAULT 'NUEVA'
        CHECK (estado IN ('NUEVA', 'EN_EVALUACION', 'INFORMACION_SOLICITADA',
                          'RECOMENDADA', 'APROBADA', 'RECHAZADA')),
    alcance               text,
    estimacion_semanas    smallint     CHECK (estimacion_semanas > 0),
    creada_en             timestamptz  NOT NULL DEFAULT now(),
    actualizada_en        timestamptz  NOT NULL DEFAULT now(),
    decidida_en           timestamptz,
    -- Hueco 5 (decidido 2026-12-07): NO hay columna motivo_rechazo.
    -- El motivo va en evento_historial (ver abajo), que lo exige.

    -- Un cambio siempre apunta a un proyecto; un proyecto nuevo nunca.
    CONSTRAINT solicitud_cambio_con_proyecto
        CHECK ((tipo = 'CAMBIO') = (proyecto_afectado_id IS NOT NULL)),
    -- Para recomendar hay que haber evaluado: alcance, estimación y prioridad.
    CONSTRAINT solicitud_recomendada_evaluada
        CHECK (estado NOT IN ('RECOMENDADA', 'APROBADA')
               OR (evaluador_id IS NOT NULL AND alcance IS NOT NULL
                   AND estimacion_semanas IS NOT NULL AND prioridad IS NOT NULL)),
    -- Aprobada o rechazada = decidida: quién y cuándo.
    CONSTRAINT solicitud_decision_completa
        CHECK ((estado IN ('APROBADA', 'RECHAZADA'))
               = (decidida_por IS NOT NULL AND decidida_en IS NOT NULL))
);
CREATE INDEX solicitud_empresa_idx ON solicitud (empresa_cliente_id);
-- La bandeja del Supervisor (HU-3.3) filtra por estado y ordena por prioridad y antigüedad.
CREATE INDEX solicitud_bandeja_idx ON solicitud (estado, prioridad DESC, creada_en);


-- =====================================================================
-- E4 · Proyectos y planificación                       -> migración V3
-- =====================================================================

CREATE TABLE proyecto (
    id                  bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    -- UNIQUE convierte "uno a muchos" en "uno a cero-o-uno" (regla 2).
    solicitud_id        bigint       NOT NULL UNIQUE REFERENCES solicitud (id),
    empresa_cliente_id  bigint       NOT NULL REFERENCES empresa_cliente (id),
    responsable_id      bigint       NOT NULL REFERENCES usuario (id),
    nombre              varchar(150) NOT NULL,
    descripcion         text,
    fecha_inicio        date,
    fecha_fin           date,
    prioridad           smallint     NOT NULL DEFAULT 2 CHECK (prioridad BETWEEN 1 AND 3),
    estado              varchar(15)  NOT NULL DEFAULT 'PLANIFICACION'
        CHECK (estado IN ('PLANIFICACION', 'EN_CURSO', 'PAUSADO', 'CERRADO', 'CANCELADO')),
    creado_en           timestamptz  NOT NULL DEFAULT now(),
    cerrado_en          timestamptz,
    -- Sin motivo_cancelacion: el motivo vive en evento_historial (hueco 5).

    -- Regla 4: la fecha final no es anterior a la de inicio.
    CONSTRAINT proyecto_fechas_ordenadas
        CHECK (fecha_fin IS NULL OR fecha_inicio IS NULL OR fecha_fin >= fecha_inicio),
    -- Regla 5 (parte que cabe en una fila): fuera de planificación hay fechas.
    -- "Al menos un hito y un trabajador" cruza tablas: la valida el backend.
    CONSTRAINT proyecto_en_marcha_con_fechas
        CHECK (estado IN ('PLANIFICACION', 'CANCELADO')
               OR (fecha_inicio IS NOT NULL AND fecha_fin IS NOT NULL)),
    CONSTRAINT proyecto_cerrado_con_fecha
        CHECK ((estado = 'CERRADO') = (cerrado_en IS NOT NULL))
);
CREATE INDEX proyecto_empresa_idx ON proyecto (empresa_cliente_id);
CREATE INDEX proyecto_responsable_idx ON proyecto (responsable_id);

-- La FK circular solicitud -> proyecto se agrega cuando ambas tablas existen.
ALTER TABLE solicitud
    ADD CONSTRAINT solicitud_proyecto_afectado_fk
    FOREIGN KEY (proyecto_afectado_id) REFERENCES proyecto (id);
CREATE INDEX solicitud_proyecto_afectado_idx ON solicitud (proyecto_afectado_id);

-- Tabla puente: UNA sola fuente de verdad de quién trabaja en qué (lección 1, punto 3).
CREATE TABLE miembro_proyecto (
    proyecto_id  bigint      NOT NULL REFERENCES proyecto (id),
    usuario_id   bigint      NOT NULL REFERENCES usuario (id),
    asignado_en  timestamptz NOT NULL DEFAULT now(),
    -- Clave compuesta: la misma persona no puede estar dos veces en un proyecto.
    PRIMARY KEY (proyecto_id, usuario_id)
);
CREATE INDEX miembro_proyecto_usuario_idx ON miembro_proyecto (usuario_id);

CREATE TABLE hito (
    id              bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    proyecto_id     bigint       NOT NULL REFERENCES proyecto (id),
    nombre          varchar(150) NOT NULL,
    fecha_objetivo  date         NOT NULL,
    orden           smallint     NOT NULL CHECK (orden > 0),
    completado_en   timestamptz,
    CONSTRAINT hito_orden_unico UNIQUE (proyecto_id, orden)
);


-- =====================================================================
-- E5 · Tareas                                          -> migración V4
-- =====================================================================

CREATE TABLE tarea (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    hito_id        bigint       NOT NULL REFERENCES hito (id),
    -- Regla 6 (solo miembros del equipo) cruza tablas: la valida el backend.
    asignado_a     bigint       REFERENCES usuario (id),
    creada_por     bigint       NOT NULL REFERENCES usuario (id),
    titulo         varchar(150) NOT NULL,
    descripcion    text,
    estado         varchar(12)  NOT NULL DEFAULT 'POR_HACER'
        CHECK (estado IN ('POR_HACER', 'EN_CURSO', 'EN_REVISION', 'HECHA')),
    prioridad      smallint     NOT NULL DEFAULT 2 CHECK (prioridad BETWEEN 1 AND 3),
    fecha_limite   date,
    creada_en      timestamptz  NOT NULL DEFAULT now(),
    completada_en  timestamptz,
    CONSTRAINT tarea_hecha_con_fecha
        CHECK ((estado = 'HECHA') = (completada_en IS NOT NULL)),
    -- No se trabaja ni se revisa una tarea sin responsable.
    CONSTRAINT tarea_en_marcha_asignada
        CHECK (estado = 'POR_HACER' OR asignado_a IS NOT NULL)
);
CREATE INDEX tarea_hito_idx ON tarea (hito_id);
-- "Mis tareas" (HU-5.2): por persona, ordenadas por fecha límite.
CREATE INDEX tarea_asignado_idx ON tarea (asignado_a, fecha_limite);

-- Avance del hito (regla 8): CALCULADO, nunca digitado.
CREATE VIEW v_avance_hito AS
SELECT h.id AS hito_id,
       h.proyecto_id,
       count(t.id)                                  AS total_tareas,
       count(t.id) FILTER (WHERE t.estado = 'HECHA') AS tareas_hechas,
       CASE WHEN count(t.id) = 0 THEN 0
            ELSE round(100.0 * count(t.id) FILTER (WHERE t.estado = 'HECHA') / count(t.id))
       END                                          AS porcentaje
FROM hito h
LEFT JOIN tarea t ON t.hito_id = h.id
GROUP BY h.id, h.proyecto_id;


-- =====================================================================
-- E6 · Entregables                                     -> migración V5
-- =====================================================================

CREATE TABLE entregable (
    id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    hito_id    bigint       NOT NULL REFERENCES hito (id),
    titulo     varchar(150) NOT NULL,
    estado     varchar(20)  NOT NULL DEFAULT 'REVISION_INTERNA'
        CHECK (estado IN ('BORRADOR', 'REVISION_INTERNA', 'PUBLICADO',
                          'CAMBIOS_SOLICITADOS', 'APROBADO')),
    creado_en  timestamptz  NOT NULL DEFAULT now()
    -- Sin "version_actual" ni "aprobado_por": son derivados.
    -- Versión actual = max(numero) en version_entregable.
    -- Quién aprobó = la revisión del cliente con resultado APROBADA.
);
CREATE INDEX entregable_hito_idx ON entregable (hito_id);

CREATE TABLE version_entregable (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    entregable_id  bigint      NOT NULL REFERENCES entregable (id),
    numero         integer     NOT NULL CHECK (numero > 0),
    archivo_id     bigint      NOT NULL UNIQUE REFERENCES archivo (id),
    subida_por     bigint      NOT NULL REFERENCES usuario (id),
    notas          text,
    subida_en      timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT version_numero_unico UNIQUE (entregable_id, numero)
);

CREATE TABLE revision_entregable (
    id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    version_id   bigint      NOT NULL REFERENCES version_entregable (id),
    revisor_id   bigint      NOT NULL REFERENCES usuario (id),
    tipo         varchar(8)  NOT NULL CHECK (tipo IN ('INTERNA', 'CLIENTE')),
    resultado    varchar(20) NOT NULL CHECK (resultado IN ('APROBADA', 'CAMBIOS_SOLICITADOS')),
    comentario   text,
    revisado_en  timestamptz NOT NULL DEFAULT now(),
    -- Pedir cambios sin decir cuáles no sirve.
    CONSTRAINT revision_cambios_con_comentario
        CHECK (resultado = 'APROBADA' OR length(trim(coalesce(comentario, ''))) > 0)
);
CREATE INDEX revision_version_idx ON revision_entregable (version_id);


-- =====================================================================
-- Comentarios: hilos en solicitudes, tareas y entregables  -> V2, ampliada en V4 y V5
-- =====================================================================

CREATE TABLE comentario (
    id             bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    autor_id       bigint      NOT NULL REFERENCES usuario (id),
    -- "Arco exclusivo": el comentario pertenece a UNA de estas tres cosas.
    -- Tres FK reales (la base las valida) en vez de un "tipo + id" genérico.
    solicitud_id   bigint      REFERENCES solicitud (id),
    tarea_id       bigint      REFERENCES tarea (id),
    entregable_id  bigint      REFERENCES entregable (id),
    cuerpo         text        NOT NULL CHECK (length(trim(cuerpo)) > 0),
    -- Interno = solo lo ve la agencia. Los de tareas siempre lo son.
    interno        boolean     NOT NULL DEFAULT false,
    creado_en      timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT comentario_un_solo_padre
        CHECK (num_nonnulls(solicitud_id, tarea_id, entregable_id) = 1),
    CONSTRAINT comentario_tarea_interno
        CHECK (tarea_id IS NULL OR interno)
);
CREATE INDEX comentario_solicitud_idx  ON comentario (solicitud_id)  WHERE solicitud_id  IS NOT NULL;
CREATE INDEX comentario_tarea_idx      ON comentario (tarea_id)      WHERE tarea_id      IS NOT NULL;
CREATE INDEX comentario_entregable_idx ON comentario (entregable_id) WHERE entregable_id IS NOT NULL;

-- Hueco 4 (decidido 2026-12-07): al enviar una tarea a revisión, el Trabajador
-- deja un comentario (obligatorio, lo exige el backend) con evidencia adjunta
-- (opcional). Se reutilizan comentario + archivo: no hace falta tabla nueva.
CREATE TABLE comentario_adjunto (
    comentario_id  bigint NOT NULL REFERENCES comentario (id),
    archivo_id     bigint NOT NULL UNIQUE REFERENCES archivo (id),
    PRIMARY KEY (comentario_id, archivo_id)
);


-- =====================================================================
-- E7 · Historial y auditoría                     -> migración V2 (se usa desde E3)
-- =====================================================================

CREATE TABLE evento_historial (
    id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id         bigint      NOT NULL REFERENCES usuario (id),
    -- Para la línea de tiempo del proyecto (HU-7.2). Nulo en eventos de
    -- solicitudes que aún no tienen proyecto.
    proyecto_id      bigint      REFERENCES proyecto (id),
    entidad_tipo     varchar(25) NOT NULL
        CHECK (entidad_tipo IN ('USUARIO', 'EMPRESA_CLIENTE', 'SOLICITUD', 'PROYECTO',
                                'HITO', 'TAREA', 'ENTREGABLE')),
    entidad_id       bigint      NOT NULL,
    accion           varchar(40) NOT NULL,
    valor_anterior   jsonb,
    valor_nuevo      jsonb,
    -- Hueco 5 (decidido 2026-12-07): el motivo de una decisión vive aquí.
    motivo           text,
    visible_cliente  boolean     NOT NULL DEFAULT false,
    ocurrido_en      timestamptz NOT NULL DEFAULT now(),
    -- Rechazar, pausar o cancelar exige motivo (regla 3). La base lo garantiza
    -- aunque el backend tenga un error.
    -- coalesce: sin él, un motivo NULL da NULL y un CHECK con NULL se APRUEBA
    -- (Postgres solo rechaza cuando la condición es false).
    CONSTRAINT evento_motivo_obligatorio
        CHECK (accion NOT IN ('SOLICITUD_RECHAZADA', 'PROYECTO_PAUSADO', 'PROYECTO_CANCELADO')
               OR length(trim(coalesce(motivo, ''))) > 0)
);
CREATE INDEX evento_proyecto_idx ON evento_historial (proyecto_id, ocurrido_en) WHERE proyecto_id IS NOT NULL;
CREATE INDEX evento_entidad_idx  ON evento_historial (entidad_tipo, entidad_id);
-- Actividad de un usuario (HU-7.3).
CREATE INDEX evento_actor_idx    ON evento_historial (actor_id, ocurrido_en);

-- Regla 12: el historial es inmutable. Ni el propio backend puede editarlo.
CREATE FUNCTION historial_inmutable() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    RAISE EXCEPTION 'evento_historial es inmutable: no se permite %', TG_OP;
END;
$$;
CREATE TRIGGER evento_historial_sin_cambios
    BEFORE UPDATE OR DELETE ON evento_historial
    FOR EACH ROW EXECUTE FUNCTION historial_inmutable();


-- =====================================================================
-- E9 · Notificaciones                                  -> migración V6
-- =====================================================================

CREATE TABLE notificacion (
    id               bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    destinatario_id  bigint       NOT NULL REFERENCES usuario (id),
    tipo             varchar(40)  NOT NULL,
    titulo           varchar(200) NOT NULL,
    enlace           varchar(300),
    leida_en         timestamptz,
    estado_correo    varchar(12)  NOT NULL DEFAULT 'NO_APLICA'
        CHECK (estado_correo IN ('NO_APLICA', 'PENDIENTE', 'ENVIADO', 'FALLIDO')),
    intentos_correo  smallint     NOT NULL DEFAULT 0 CHECK (intentos_correo >= 0),
    creada_en        timestamptz  NOT NULL DEFAULT now()
);
-- Campana de no leídas (HU-9.2).
CREATE INDEX notificacion_no_leidas_idx ON notificacion (destinatario_id, creada_en DESC) WHERE leida_en IS NULL;
-- Cola de correos por enviar (HU-9.1).
CREATE INDEX notificacion_correo_pendiente_idx ON notificacion (creada_en) WHERE estado_correo = 'PENDIENTE';

CREATE TABLE preferencia_notificacion (
    usuario_id  bigint      NOT NULL REFERENCES usuario (id),
    tipo        varchar(40) NOT NULL,
    por_correo  boolean     NOT NULL DEFAULT true,
    PRIMARY KEY (usuario_id, tipo)
);

-- Las vistas de KPI (v_kpi_*) se diseñan con E8.
