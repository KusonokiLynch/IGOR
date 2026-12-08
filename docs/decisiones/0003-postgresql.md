---
id: ADR-0003
tipo: decision
estado: aceptada
actualizado: 2026-12-02
resumen: "PostgreSQL + JPA + Flyway en lugar de MongoDB."
relacionados: [docs/03-dominio.md, docs/esquema/esquema.sql]
---

# ADR 0003 · PostgreSQL en lugar de MongoDB

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto
Los datos actuales están en un cluster de MongoDB Atlas que pertenece a la cuenta de otra persona, así que de todas formas hay que crear una base nueva. Además, el dominio es muy relacional: clientes → solicitudes → proyectos → hitos → tareas → entregables, más un historial. Y los reportes necesitan agregaciones.

## Decisión
**PostgreSQL**, con **Spring Data JPA** y las migraciones del esquema versionadas con **Flyway**. **Se arranca sin datos**: no se migra nada de Mongo, y para desarrollo y demos se carga un script con datos de ejemplo.

## Por qué
- Las relaciones y las reglas de integridad (claves foráneas, `NOT NULL`, `UNIQUE`) las garantiza la base de datos, no el código.
- Los KPI y reportes salen con SQL normal (`GROUP BY`, `JOIN`).
- Con Flyway el esquema queda en git y se puede reproducir en cualquier entorno.
- Es la base de datos que más piden las ofertas de backend Java.

## Consecuencias
- Se reescriben los modelos y repositorios. Los IDs pasan de `String` (ObjectId) a `Long` o `UUID`.
- Spring Session deja de usar Mongo.
- El cluster de Mongo actual se da de baja cuando el nuevo backend esté desplegado.
