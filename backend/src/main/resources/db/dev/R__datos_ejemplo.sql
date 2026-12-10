-- Datos de ejemplo. Solo se cargan con el perfil "dev"; nunca llegan a producción.
-- Migración repetible (R__): Flyway la vuelve a correr cuando cambia, por eso no
-- debe duplicar nada (ON CONFLICT DO NOTHING).
-- Las cuentas quedan pendientes de activación: aquí no se guardan contraseñas.

INSERT INTO empresa_cliente (razon_social, nit, correo_contacto)
VALUES ('Café del Valle S.A.S.', '900000001-1', 'contacto@cafe.example.com')
ON CONFLICT DO NOTHING;

INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol, especialidad)
VALUES ('Diana Directora',    'director@example.com',   'CC', '0000000001', 'DIRECTOR',   NULL),
       ('Saúl Supervisor',    'supervisor@example.com', 'CC', '0000000002', 'SUPERVISOR', NULL),
       ('Teresa Trabajadora', 'trabajador@example.com', 'CC', '0000000003', 'TRABAJADOR', 'Frontend')
ON CONFLICT DO NOTHING;

INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol, empresa_cliente_id)
SELECT 'Carlos Cliente', 'cliente@example.com', 'CC', '0000000004', 'CLIENTE', id
FROM empresa_cliente WHERE nit = '900000001-1'
ON CONFLICT DO NOTHING;
