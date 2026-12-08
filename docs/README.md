---
id: MAPA
tipo: mapa
estado: aprobado
actualizado: 2026-12-08
resumen: "Mapa de toda la documentación de IGOR: un enlace y una línea por documento. Punto de partida para personas y agentes."
relacionados: [CLAUDE.md, contexto/proyecto.md]
---

# Documentación de IGOR

> **Punto de partida.** Este repo es también la bóveda de Obsidian del proyecto. Abre este archivo primero y sigue los enlaces.
> El estado del día a día está en [contexto/proyecto.md](../contexto/proyecto.md) y la historia, en [contexto/bitacora.md](../contexto/bitacora.md).

## Producto

| Documento | Qué tiene | Estado |
|---|---|---|
| [01 · Visión](01-vision.md) | Problema, propuesta, roles, alcance del MVP, riesgos | v0.3 |
| [02 · Requisitos](02-requisitos.md) | Funcionales (resumen), 33 RNF medibles (`RNF-XXX-NN`) y matriz de autorización (§4) | Borrador v0.1 |
| [03 · Dominio](03-dominio.md) | Glosario, 12 reglas del negocio, ciclos de vida y diagrama entidad-relación | Borrador v0.2 |
| [Backlog](historias/backlog.md) | 10 épicas, 42 historias (`HU-x.y`) y 6 tareas técnicas (`T-10.x`), sincronizadas con Jira | v1.3 |
| 04 · Arquitectura | Contenedores, módulos del backend, stack y despliegue | Pendiente |
| 05 · Calidad | Estrategia de tests, Quality Gate y Definition of Done | Pendiente |

## Base de datos

| Documento | Qué tiene | Estado |
|---|---|---|
| [Esquema](esquema/README.md) | Cómo se organiza el esquema y cómo se parte en migraciones V1..V6 | Borrador v0.1 |
| [esquema.sql](esquema/esquema.sql) | Las 17 tablas y la vista, comentadas; fuente de verdad de columnas y restricciones | Validado en PG 17.2 |
| [pruebas.sql](esquema/pruebas.sql) | 25 casos que intentan romper las reglas | 25/25 ✅ |

## Decisiones de arquitectura (ADR)

| # | Decisión | Estado |
|---|---|---|
| [0001](decisiones/0001-api-rest-y-spa.md) | Backend como API REST y frontend como SPA | Aceptada |
| [0002](decisiones/0002-react-typescript.md) | React + TypeScript (Vite) | Aceptada |
| [0003](decisiones/0003-postgresql.md) | PostgreSQL en lugar de MongoDB | Aceptada |
| [0004](decisiones/0004-despliegue.md) | Render + Neon + Vercel | Propuesta |
| [0005](decisiones/0005-quality-gate.md) | Quality Gate: cobertura ≥ 90 %, duplicación < 1 % | Aceptada |
| [0006](decisiones/0006-almacenamiento-archivos.md) | Archivos de entregables en Cloudflare R2 (compatible con S3) | Propuesta |

## Aprendizaje

Lecciones escritas para aprender arquitectura con el propio proyecto. Van en orden.

| Lección | Tema |
|---|---|
| [1 · Relaciones de la BD](aprendizaje/arquitectura/01-relaciones-bd.md) | Qué falló en las relaciones del modelo original y cómo se corrige |
| [2 · Del dominio al esquema físico](aprendizaje/arquitectura/02-esquema-fisico.md) | Dónde vive cada regla, qué no se guarda, arco exclusivo, la trampa del NULL, índices |

## El IGOR original (solo referencia)

| Documento | Qué tiene |
|---|---|
| [Rescate](legado/README.md) | Qué se rescata, corrige y descarta; los 12 huecos y sus decisiones (§5) |
| [Informe de modelos](legado/informe-modelos.md) | Los 5 modelos de datos y los diagramas UML, uno por uno |
| [Informe de documentos](legado/informe-documentos.md) | Actas, requisitos, historias y patrones |
| [Informe de arquitectura y UI](legado/informe-arquitectura-ui.md) | Paquetes, componentes, despliegue, red y wireframes |

## Convenciones de la bóveda

- **Enlaces** Markdown relativos: `[texto](ruta.md)`. Nada de `[[wikilinks]]`, embeds, Dataview ni Canvas: GitHub y los agentes no los entienden.
- **IDs estables**, siempre escritos igual: `HU-3.8`, `T-10.2`, `ADR-0006`, `RNF-SEG-09`, `SCRUM-53`.
- **Una sola fuente de verdad:** si un dato tiene documento dueño, los demás enlazan.
- **Frontmatter** al inicio de cada documento:

```yaml
---
id: ADR-0007            # ID estable y buscable
tipo: decision          # mapa | vision | requisitos | dominio | esquema | backlog | decision | leccion | legado
estado: propuesta       # borrador | propuesta | aceptada | aprobado | obsoleto
actualizado: 2026-12-08
resumen: "Una línea que diga si este documento es el que buscas."
relacionados: [docs/03-dominio.md]   # rutas desde la raíz del repo
---
```

## Jira

El backlog se sincroniza con Jira (proyecto **IGOR**, clave `SCRUM`):

```powershell
$env:JIRA_EMAIL = "<correo de la cuenta Atlassian>"   # el token se lee de C:\Tokens\jira.txt o de $env:JIRA_TOKEN_FILE
.\scripts\jira-cargar-backlog.ps1 -DryRun              # muestra lo que haría
.\scripts\jira-cargar-backlog.ps1                      # crea o actualiza los issues
```

Cada issue lleva la etiqueta `ref-<ID>` (por ejemplo `ref-HU-1.1`), así que volver a correr el script **actualiza** los issues en vez de duplicarlos.
