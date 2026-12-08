---
id: LECCION-ARQ-02
tipo: leccion
estado: borrador
actualizado: 2026-12-08
resumen: "Cómo se pasa del modelo de dominio al esquema físico de PostgreSQL: dónde vive cada regla, qué no se guarda, arco exclusivo, inmutabilidad, índices y la trampa del NULL en los CHECK."
relacionados: [aprendizaje/arquitectura/01-relaciones-bd.md, docs/esquema/esquema.sql, docs/esquema/README.md, docs/03-dominio.md]
---

# Lección 2 · Del modelo de dominio al esquema físico

> **Antes:** la [lección 1](01-relaciones-bd.md) muestra qué falló en las relaciones del IGOR original.
> **Aquí:** las decisiones que se tomaron al escribir [esquema.sql](../../docs/esquema/esquema.sql). Cada punto cita la restricción real, para que la busques en el archivo.

## 1. Dónde vive cada regla

[03-dominio](../../docs/03-dominio.md) §2 tiene 12 reglas del negocio. La pregunta para cada una es: **¿la base de datos puede comprobarla sola?**

- **Si la regla mira una sola fila → `CHECK` en la base.** Ejemplo: "un Cliente pertenece a una empresa y los demás roles a ninguna" (`usuario_empresa_solo_cliente`):

  ```sql
  CHECK ((rol = 'CLIENTE') = (empresa_cliente_id IS NOT NULL))
  ```

  Se lee "ser Cliente equivale a tener empresa". Una sola línea cubre los dos sentidos.

- **Si la regla cruza tablas → servicio del dominio en el backend.** Ejemplo: "solo se asignan tareas a miembros del equipo" (regla 6). Para comprobarla hay que consultar `miembro_proyecto`, y un `CHECK` no puede hacer consultas. La valida el servicio, dentro de la **misma transacción** que guarda la tarea.

**Por qué en las dos capas:** el backend da mensajes claros al usuario; la base es la red de seguridad si el backend tiene un error. Una regla que solo vive en la pantalla no es una regla.

## 2. Lo que no se guarda

Un valor que se puede **calcular** a partir de otros no se guarda, porque tarde o temprano deja de coincidir con ellos.

| Dato | Cómo se obtiene |
|---|---|
| Código `SOL-0042` | Formateando el `id` |
| Versión actual de un entregable | `max(numero)` en `version_entregable` |
| Quién aprobó un entregable | La revisión del cliente con resultado `APROBADA` |
| Avance de un hito | La vista `v_avance_hito` |

Es la misma lección de los KPI digitados a mano del original ([lección 1](01-relaciones-bd.md) §6).

## 3. Un hueco del negocio se vuelve una decisión de modelo

Las cuatro decisiones del 2026-12-07 muestran tres formas distintas de modelar algo nuevo:

- **Una columna con su regla.** La solicitud de cambio es `solicitud.tipo = 'CAMBIO'` más `proyecto_afectado_id`, y la regla `solicitud_cambio_con_proyecto` obliga a que vayan juntas. No hizo falta una tabla nueva, porque el flujo es el mismo.
- **Reutilizar lo que ya existe.** La evidencia de las tareas usa `comentario` + `comentario_adjunto`, las mismas tablas de las solicitudes.
- **Un solo lugar para un concepto.** El motivo de rechazar, pausar o cancelar va en `evento_historial.motivo`, en vez de tener columnas `motivo_*` repartidas en cada tabla.

## 4. Arco exclusivo

Un comentario cuelga de una solicitud, de una tarea **o** de un entregable. Hay dos formas de modelarlo:

| Opción | Problema |
|---|---|
| `padre_tipo` + `padre_id` (genérico) | `padre_id` no puede ser clave foránea, así que la base no valida que el padre exista |
| **Tres FK reales + "exactamente una llena"** ✅ | Ninguno: la base valida cada referencia |

```sql
CHECK (num_nonnulls(solicitud_id, tarea_id, entregable_id) = 1)
```

(`evento_historial` sí usa `entidad_tipo` + `entidad_id`, porque registra eventos de **cualquier** entidad y es un registro, no una relación que se navega.)

## 5. Lo que nadie debe poder cambiar

El historial es auditoría: si se puede editar, no sirve como prueba. Un **trigger** rechaza cualquier `UPDATE` o `DELETE` en `evento_historial`, aunque venga del propio backend:

```sql
CREATE TRIGGER evento_historial_sin_cambios
    BEFORE UPDATE OR DELETE ON evento_historial
    FOR EACH ROW EXECUTE FUNCTION historial_inmutable();
```

## 6. La trampa del NULL (error real encontrado al probar)

La primera versión exigía el motivo así:

```sql
CHECK (accion NOT IN ('SOLICITUD_RECHAZADA', ...) OR length(trim(motivo)) > 0)
```

La prueba "rechazo **sin** motivo" **pasó**, cuando debía fallar. El motivo:

1. Con `motivo = NULL`, `length(trim(NULL))` da **NULL**.
2. `false OR NULL` da **NULL**.
3. Un `CHECK` solo rechaza cuando el resultado es **`false`**. NULL no es `false`, así que la fila entra.

La corrección convierte el NULL en texto vacío antes de medirlo:

```sql
OR length(trim(coalesce(motivo, ''))) > 0
```

**Lección:** en SQL hay tres valores de verdad (verdadero, falso y desconocido). Toda regla sobre una columna que admite NULL necesita una prueba con NULL explícito. Por eso [pruebas.sql](../../docs/esquema/pruebas.sql) tiene casos que **deben fallar**: probar solo los casos buenos no habría encontrado este error.

## 7. Detalles que evitan errores comunes

- **El correo es único sin importar mayúsculas:** `CREATE UNIQUE INDEX ... ON usuario (lower(correo))`. `Ana@x.co` y `ana@x.co` son la misma persona.
- **Documentos y NIT como texto:** un entero pierde los ceros a la izquierda y no admite guion.
- **La prioridad como número (1..3):** así `ORDER BY prioridad DESC` ordena bien. Con texto se ordena alfabéticamente y daría MEDIA, BAJA, ALTA.
- **Se guarda el hash del token, nunca el token:** si la base se filtra, los enlaces de los correos no sirven.
- **`UNIQUE` sobre una FK** convierte "uno a muchos" en "uno a cero-o-uno" (`proyecto.solicitud_id`).

## 8. Los índices siguen a las pantallas

Un índice se crea porque **una pantalla concreta** lo necesita, no "por si acaso":

| Pantalla | Índice |
|---|---|
| Bandeja del Supervisor (HU-3.3) | `solicitud (estado, prioridad DESC, creada_en)` |
| Mis tareas (HU-5.2) | `tarea (asignado_a, fecha_limite)` |
| Campana de no leídas (HU-9.2) | `notificacion (...) WHERE leida_en IS NULL`: un índice **parcial**, más pequeño |
| Cola de correos (HU-9.1) | `notificacion (creada_en) WHERE estado_correo = 'PENDIENTE'` |

## Para practicar

1. Busca en `esquema.sql` una regla de las 12 que **no** tenga `CHECK` y explica por qué no puede tenerlo.
2. Escribe en `pruebas.sql` un caso que suba la versión 0 de un entregable. ¿Qué restricción lo detiene?
3. ¿Qué pasaría con la bandeja si `prioridad` fuera `varchar` con 'BAJA', 'MEDIA', 'ALTA'?
