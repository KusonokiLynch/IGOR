---
id: APRENDIZAJE
tipo: mapa
estado: aprobado
actualizado: 2026-12-08
resumen: "Mapa de las lecciones de IGOR: arquitectura, IA aplicada al desarrollo y React, aprendidas con el propio proyecto. Incluye la ruta de lo que viene."
relacionados: [docs/README.md, docs/legado/README.md, CLAUDE.md]
---

# Aprendizaje

Las lecciones de este proyecto, separadas de la documentación del producto (`docs/`).

- **`docs/`** dice **qué** es IGOR y qué se decidió.
- **`aprendizaje/`** explica **por qué** y **cómo** se piensa cada decisión, con ejemplos reales del repo.

Cada lección cita archivos que existen: se aprende leyendo el proyecto, no un ejemplo inventado.

## Arquitectura

| # | Lección | Tema | Estado |
|---|---|---|---|
| 1 | [Relaciones de la BD](arquitectura/01-relaciones-bd.md) | Qué falló en el modelo de datos del IGOR original y cómo se corrige | ✅ |
| 2 | [Del dominio al esquema físico](arquitectura/02-esquema-fisico.md) | Dónde vive cada regla, qué no se guarda, arco exclusivo, la trampa del NULL, índices | ✅ |
| 3 | Migraciones con Flyway | De `esquema.sql` a V1..V6; por qué una migración aplicada no se edita | Con T-10.2 |
| 4 | Módulos por capacidad de negocio | Organizar el backend por lo que cambia junto (Solicitudes, Proyectos), no por capa técnica | Con T-10.3 |
| 5 | La API es un contrato | OpenAPI y DTO; por qué nunca se exponen las entidades | Con T-10.3 |
| 6 | Dependencias con dirección | Reglas verificadas con ArchUnit o Spring Modulith, no con un dibujo | Con T-10.3 |
| 7 | Seguridad desde el diseño | Hash de contraseñas, secretos fuera del código, autorización en el backend | Con E1 |
| 8 | Inversión de dependencias | La interfaz `AlmacenArchivos` y por qué el dominio no conoce a Cloudflare | Con E6 |
| 9 | Diagramas que responden preguntas | C4: contexto, contenedores y componentes | Con 04-arquitectura |

La ruta sale de las lecciones del rescate ([legado §4](../docs/legado/README.md)) y del orden del backlog: cada lección llega cuando el proyecto la necesita.

## IA aplicada al desarrollo

| # | Lección | Tema | Estado |
|---|---|---|---|
| 1 | [Documentación que los agentes navegan bien](ia/01-documentacion-para-agentes.md) | Revelación progresiva, IDs, enlaces, frontmatter, subagentes y permisos | ✅ |

## React

Empieza con T-10.4 (esqueleto del frontend). Primero: componentes y props, estado, efectos, y los cuatro estados de toda pantalla (cargando, vacío, error y éxito).

## Cómo se escribe una lección

- Frontmatter con `id: LECCION-<AREA>-NN`, `tipo: leccion` y un `resumen` de una línea.
- Parte de un caso real del repo y cita los archivos.
- Explica el **porqué** antes que el cómo.
- Termina con ejercicios para practicar.
- Se agrega a la tabla de esta página.
