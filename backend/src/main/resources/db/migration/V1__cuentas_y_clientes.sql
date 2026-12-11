-- V1 · E1 Cuentas + E2 Clientes. Diseño completo: docs/esquema/esquema.sql
-- Una migración aplicada NUNCA se edita: los cambios van en una nueva (V2, V3...).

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
