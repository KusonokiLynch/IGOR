-- Casos de prueba de las restricciones de esquema.sql.
-- Formato: bloques separados por una línea '---'. El primero carga los datos base;
-- cada bloque siguiente corre en un savepoint y se deshace. '-- FAIL' = la base debe rechazarlo.
-- En T-10.2 se convierten en tests de integración (Testcontainers + Flyway).

-- datos base
INSERT INTO empresa_cliente (razon_social, nit) VALUES ('Acme', '900123456-7');
INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol, empresa_cliente_id) VALUES ('Cli', 'cli@a.co', 'CC', '0012', 'CLIENTE', 1);
INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol) VALUES ('Sup', 'sup@a.co', 'CC', '0013', 'SUPERVISOR');
INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol) VALUES ('Tra', 'tra@a.co', 'CC', '0014', 'TRABAJADOR');
INSERT INTO solicitud (empresa_cliente_id, creada_por, categoria, titulo, descripcion, estado, evaluador_id, alcance, estimacion_semanas, prioridad, decidida_por, decidida_en) VALUES (1, 1, 'SITIO_WEB', 'Web', 'Una web', 'APROBADA', 2, 'todo', 4, 3, 2, now());
INSERT INTO proyecto (solicitud_id, empresa_cliente_id, responsable_id, nombre) VALUES (1, 1, 2, 'Web Acme');
INSERT INTO hito (proyecto_id, nombre, fecha_objetivo, orden) VALUES (1, 'Diseño', '2027-01-10', 1);
INSERT INTO tarea (hito_id, creada_por, asignado_a, titulo, estado, completada_en) VALUES (1, 2, 3, 'A', 'HECHA', now()), (1, 2, 3, 'B', 'EN_CURSO', null);
INSERT INTO comentario (autor_id, tarea_id, cuerpo, interno) VALUES (3, 2, 'Listo, adjunto captura', true);
SELECT 1 FROM v_avance_hito WHERE porcentaje = 50 HAVING count(*) = 1;
---
-- FAIL cliente sin empresa
INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol) VALUES ('X', 'x@a.co', 'CC', '1', 'CLIENTE');
---
-- FAIL supervisor con empresa
INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol, empresa_cliente_id) VALUES ('X', 'x@a.co', 'CC', '1', 'SUPERVISOR', 1);
---
-- FAIL correo repetido con otras mayusculas
INSERT INTO usuario (nombre_completo, correo, tipo_documento, numero_documento, rol) VALUES ('X', 'SUP@A.CO', 'CC', '99', 'TRABAJADOR');
---
-- FAIL cuenta activa sin password
UPDATE usuario SET estado = 'ACTIVA' WHERE id = 2;
---
-- FAIL cambio sin proyecto
INSERT INTO solicitud (empresa_cliente_id, creada_por, categoria, titulo, descripcion, tipo) VALUES (1, 1, 'OTRO', 'C', 'd', 'CAMBIO');
---
-- solicitud de cambio valida
INSERT INTO solicitud (empresa_cliente_id, creada_por, categoria, titulo, descripcion, tipo, proyecto_afectado_id) VALUES (1, 1, 'OTRO', 'C', 'd', 'CAMBIO', 1);
---
-- FAIL recomendar sin evaluar
INSERT INTO solicitud (empresa_cliente_id, creada_por, categoria, titulo, descripcion, estado) VALUES (1, 1, 'OTRO', 'C', 'd', 'RECOMENDADA');
---
-- FAIL segundo proyecto para la misma solicitud
INSERT INTO proyecto (solicitud_id, empresa_cliente_id, responsable_id, nombre) VALUES (1, 1, 2, 'Otro');
---
-- FAIL proyecto en curso sin fechas
UPDATE proyecto SET estado = 'EN_CURSO' WHERE id = 1;
---
-- FAIL fecha fin antes que inicio
UPDATE proyecto SET fecha_inicio = '2027-02-01', fecha_fin = '2027-01-01' WHERE id = 1;
---
-- FAIL miembro duplicado
INSERT INTO miembro_proyecto (proyecto_id, usuario_id) VALUES (1, 3), (1, 3);
---
-- FAIL tarea hecha sin fecha
INSERT INTO tarea (hito_id, creada_por, asignado_a, titulo, estado) VALUES (1, 2, 3, 'C', 'HECHA');
---
-- FAIL tarea en curso sin asignar
INSERT INTO tarea (hito_id, creada_por, titulo, estado) VALUES (1, 2, 'C', 'EN_CURSO');
---
-- FAIL comentario con dos padres
INSERT INTO comentario (autor_id, solicitud_id, tarea_id, cuerpo, interno) VALUES (2, 1, 1, 'x', true);
---
-- FAIL comentario sin padre
INSERT INTO comentario (autor_id, cuerpo) VALUES (2, 'x');
---
-- FAIL comentario de tarea no interno
INSERT INTO comentario (autor_id, tarea_id, cuerpo) VALUES (2, 1, 'x');
---
-- FAIL rechazo sin motivo
INSERT INTO evento_historial (actor_id, entidad_tipo, entidad_id, accion) VALUES (2, 'SOLICITUD', 1, 'SOLICITUD_RECHAZADA');
---
-- FAIL cancelar con motivo en blanco
INSERT INTO evento_historial (actor_id, proyecto_id, entidad_tipo, entidad_id, accion, motivo) VALUES (2, 1, 'PROYECTO', 1, 'PROYECTO_CANCELADO', '   ');
---
-- FAIL editar historial
INSERT INTO evento_historial (actor_id, proyecto_id, entidad_tipo, entidad_id, accion, motivo) VALUES (2, 1, 'PROYECTO', 1, 'PROYECTO_PAUSADO', 'Cliente sin presupuesto');
UPDATE evento_historial SET motivo = 'otro';
---
-- FAIL borrar historial
INSERT INTO evento_historial (actor_id, entidad_tipo, entidad_id, accion) VALUES (2, 'SOLICITUD', 1, 'SOLICITUD_CREADA');
DELETE FROM evento_historial;
---
-- FAIL archivo de 30 MB
INSERT INTO archivo (nombre_original, tipo_mime, tamano_bytes, ruta_almacenamiento, sha256, subido_por) VALUES ('a.pdf', 'application/pdf', 31457280, 'k/1', repeat('a',64), 3);
---
-- FAIL cliente pide cambios sin comentario
INSERT INTO archivo (nombre_original, tipo_mime, tamano_bytes, ruta_almacenamiento, sha256, subido_por) VALUES ('a.pdf', 'application/pdf', 100, 'k/1', repeat('a',64), 3);
INSERT INTO entregable (hito_id, titulo) VALUES (1, 'Mockups');
INSERT INTO version_entregable (entregable_id, numero, archivo_id, subida_por) VALUES ((SELECT max(id) FROM entregable), 1, (SELECT max(id) FROM archivo), 3);
INSERT INTO revision_entregable (version_id, revisor_id, tipo, resultado) VALUES ((SELECT max(id) FROM version_entregable), 1, 'CLIENTE', 'CAMBIOS_SOLICITADOS');
---
-- FAIL cliente pide cambios con comentario NULL explicito
INSERT INTO archivo (nombre_original, tipo_mime, tamano_bytes, ruta_almacenamiento, sha256, subido_por) VALUES ('b.pdf', 'application/pdf', 100, 'k/2', repeat('b',64), 3);
INSERT INTO entregable (hito_id, titulo) VALUES (1, 'Logo');
INSERT INTO version_entregable (entregable_id, numero, archivo_id, subida_por) VALUES ((SELECT max(id) FROM entregable), 1, (SELECT max(id) FROM archivo), 3);
INSERT INTO revision_entregable (version_id, revisor_id, tipo, resultado, comentario) VALUES ((SELECT max(id) FROM version_entregable), 1, 'CLIENTE', 'CAMBIOS_SOLICITADOS', NULL);
---
-- flujo valido de entregable aprobado
INSERT INTO archivo (nombre_original, tipo_mime, tamano_bytes, ruta_almacenamiento, sha256, subido_por) VALUES ('c.pdf', 'application/pdf', 100, 'k/3', repeat('c',64), 3);
INSERT INTO entregable (hito_id, titulo) VALUES (1, 'Manual');
INSERT INTO version_entregable (entregable_id, numero, archivo_id, subida_por) VALUES ((SELECT max(id) FROM entregable), 1, (SELECT max(id) FROM archivo), 3);
INSERT INTO revision_entregable (version_id, revisor_id, tipo, resultado) VALUES ((SELECT max(id) FROM version_entregable), 1, 'CLIENTE', 'APROBADA');
---
-- pausa valida con motivo
INSERT INTO evento_historial (actor_id, proyecto_id, entidad_tipo, entidad_id, accion, motivo) VALUES (2, 1, 'PROYECTO', 1, 'PROYECTO_PAUSADO', 'Esperando contenidos del cliente');
