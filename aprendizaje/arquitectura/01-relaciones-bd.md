---
id: LECCION-ARQ-01
tipo: leccion
estado: borrador
actualizado: 2026-12-04
resumen: "Qué falló en las relaciones de la BD del IGOR original y cómo se corrigió (listas en columnas, roles como tablas, acciones como datos)."
relacionados: [aprendizaje/arquitectura/02-esquema-fisico.md, docs/legado/informe-modelos.md, docs/03-dominio.md]
---

# Lección 1 · Relaciones de la base de datos: qué falló en el IGOR original

> **Estado:** notas (2026-12-04); la continuación paso a paso es la [lección 2](02-esquema-fisico.md). El detalle, modelo por modelo, está en [informe-modelos](../../docs/legado/informe-modelos.md) §2 a §4. El modelo corregido está en [03-dominio](../../docs/03-dominio.md).
>
> **Hecho (2026-12-08):** la versión paso a paso, del modelo al esquema físico, es la [lección 2](02-esquema-fisico.md).

## Punto de partida

En el material original hay **cinco modelos de datos distintos** y ninguno coincide con otro:

- el diagrama de clases;
- el modelo entidad-relación (notación de Chen);
- tres modelos relacionales de SQL Server.

A eso se suma la app que se construyó en **MongoDB**, que no se parece a ninguno de ellos.

## 1. Lo más grave

- **La empresa casi desaparece.** En el modelo entidad-relación existe, pero sin nombre ni NIT: solo tiene IDs de otras tablas. En el modelo relacional 01, empresa y cliente se apuntan mutuamente (`Cliente.IdEmpresa` ↔ `Empresa.Idcliente`), lo que obliga a que una empresa tenga **un solo** cliente. En los modelos 02 y 03 la empresa ya no está.
- **El proyecto tenía como clave primaria `IdDocumentacion`.** Es un error de copiar y pegar, pero rompe todas las relaciones con proyecto.
- **Las tareas no estaban ligadas a un proyecto** ni en el diagrama de clases ni en el modelo entidad-relación. Recién el modelo relacional 03 lo corrige.
- **El cliente era dueño de las tareas** (Cliente 1 : * Tarea). Es justo lo contrario de lo que se busca: el cliente no ve el trabajo interno.

## 2. Listas metidas en columnas

En el modelo relacional 02, las listas del diagrama de clases (`Proyectos List`, `Tareas List`) se convirtieron en columnas: `proyectos`, `tareasAsignadas`, `recursosAsignados`… Las líneas del dibujo no tienen ninguna clave foránea que las respalde, así que **la base de datos no puede validar nada**.

**Regla:** cuando algo tiene "muchos de otra cosa", eso no va en una columna. Va en una **tabla intermedia**, donde cada fila dice "este trabajador está en este proyecto". Romper esta regla viola la primera forma normal (1FN).

## 3. La misma relación guardada en tres lugares (app real, MongoDB)

Quién trabaja en qué proyecto estaba en tres sitios:

- `usuarios.proyectos_asignados` (un arreglo);
- `proyectos.actores`;
- la colección `tareas_asignadas`.

Nada obligaba a que coincidieran. En cuanto uno se actualiza y los otros no, cada pantalla muestra una cosa distinta.

**Corrección:** una sola fuente de verdad, la tabla `miembro_proyecto`.

## 4. Los roles como clases o tablas separadas

Cliente, Trabajador, Supervisor y Director eran subclases de Usuario, o tablas aparte enlazadas por `id_usuario`. Eso trae tres problemas:

- **Cambiar el rol** de alguien obliga a borrar la fila de una tabla y crearla en otra.
- **Nada impide** que una persona quede en dos tablas a la vez.
- **Los datos personales se repetían** en Usuario, Cliente y Trabajador. El Trabajador ni siquiera estaba ligado a Usuario, así que no tenía cuenta.

**Corrección:** el rol es una **columna** de `usuario`, con los valores permitidos fijados por una restricción `CHECK`.

## 5. Las acciones convertidas en datos

El diccionario de datos tiene columnas como `GestionarKPI LIST`, `EliminarProyecto LIST` o `DefinirRoles LIST`: son los métodos del diagrama de clases pasados a columnas.

Es el error de fondo más grave, porque **lo que alguien puede hacer es un permiso, no un dato**.

**Corrección:** los permisos viven en la matriz de autorización de [02-requisitos](../../docs/02-requisitos.md) §4.

## 6. Errores menores, pero repetidos

- **Totales guardados a mano** (`NumeroProyectos`, `NumeroTrabajadores`, KPI digitados de 1 a 5): tarde o temprano dejan de coincidir con la realidad. **Corrección:** se calculan con vistas o consultas.
- **Estados como texto libre**, o una tabla `Estado` que solo tiene un ID y ningún nombre. **Corrección:** `CHECK` con los estados de cada ciclo de vida.
- **Tipos mal elegidos:**
  - El documento de identidad era un entero, así que se pierden los ceros a la izquierda y no cabe un NIT con guion. Debe ser texto.
  - Se usaban tipos que no existen en SQL (`LIST`).
  - Se usaban tipos exclusivos de SQL Server (`VARCHAR(MAX)`, que en PostgreSQL es `TEXT`).

## Lo que se rescató

- **"Una empresa con muchos contactos"** (modelo entidad-relación): es la base de `empresa_cliente` y sus usuarios.
- **El modelo relacional 03, el mejor de todos:**
  - tablas intermedias con datos propios (`TareaRecurso` con `cantidad`, `ProyectoVersion` con fecha);
  - la convención `id` / `id_<tabla>`.
- **La idea de versionar**, que ahora es entregable → versiones → revisiones.
- **Los campos útiles de usuario:** documento, especialidad y fecha de registro.

## Cómo quedan las relaciones en el modelo nuevo

- Una **empresa cliente** tiene muchos usuarios de rol Cliente y muchas solicitudes.
- Una **solicitud** da lugar como máximo a un proyecto.
- Un **proyecto** tiene muchos miembros (`miembro_proyecto`) y muchos hitos.
- Un **hito** tiene muchas tareas y muchos entregables.
- Un **entregable** tiene muchas versiones, y cada versión muchas revisiones.

Cada relación la sostiene **una** clave foránea, en **un** solo lugar.
