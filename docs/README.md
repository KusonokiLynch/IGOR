# Documentación de IGOR

| Documento | Contenido | Estado |
|-----------|-----------|--------|
| [01 · Visión](01-vision.md) | Problema, propuesta, roles, alcance del MVP, riesgos | v0.3 |
| [02 · Requisitos](02-requisitos.md) | Funcionales (resumen), 33 no funcionales medibles y matriz de autorización | Borrador v0.1 |
| [03 · Dominio](03-dominio.md) | Glosario, reglas del negocio, ciclos de vida y modelo entidad-relación | Borrador v0.1 |
| 04 · Arquitectura | Contenedores, stack y despliegue | Pendiente |
| 05 · Calidad | Estrategia de tests, Quality Gate y Definition of Done | Pendiente |
| [Backlog](historias/backlog.md) | 10 épicas, 41 historias y 6 tareas técnicas, sincronizadas con Jira | v1.2 |
| [Rescate del IGOR original](legado/README.md) | Qué se rescata, corrige y descarta de los 4 trimestres de documentación | v1 |
| [Lección 1 · Relaciones de la BD](aprendizaje/arquitectura/01-relaciones-bd.md) | Qué falló en las relaciones del modelo original y cómo se corrige | Notas para retomar |

## Decisiones de arquitectura (ADR)

| # | Decisión | Estado |
|---|----------|--------|
| [0001](decisiones/0001-api-rest-y-spa.md) | Backend como API REST y frontend como SPA | Aceptada |
| [0002](decisiones/0002-react-typescript.md) | React + TypeScript (Vite) | Aceptada |
| [0003](decisiones/0003-postgresql.md) | PostgreSQL en lugar de MongoDB | Aceptada |
| [0004](decisiones/0004-despliegue.md) | Render + Neon + Vercel | Propuesta |
| [0005](decisiones/0005-quality-gate.md) | Quality Gate: cobertura ≥ 90 %, duplicación < 1 % | Aceptada |
| [0006](decisiones/0006-almacenamiento-archivos.md) | Archivos de entregables en Cloudflare R2 (compatible con S3) | Propuesta |

## Jira

El backlog vive en [`historias/backlog.md`](historias/backlog.md) y se sincroniza con Jira (proyecto **IGOR**, clave `SCRUM`) así:

```powershell
$env:JIRA_EMAIL = "<correo de la cuenta Atlassian>"   # el token se lee de C:\Tokens\jira.txt o de $env:JIRA_TOKEN_FILE
.\scripts\jira-cargar-backlog.ps1 -DryRun              # muestra lo que haría
.\scripts\jira-cargar-backlog.ps1                      # crea o actualiza los issues
```

Cada issue lleva la etiqueta `ref-<ID>` (por ejemplo `ref-HU-1.1`), así que volver a correr el script **actualiza** los issues en vez de duplicarlos.
