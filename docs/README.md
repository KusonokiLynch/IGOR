# Documentación de IGOR

| Documento | Contenido | Estado |
|-----------|-----------|--------|
| [01 · Visión](01-vision.md) | Problema, propuesta, roles y alcance del MVP | v0.2 |
| 02 · Requisitos | Requisitos funcionales y no funcionales | Pendiente |
| 03 · Dominio | Entidades, estados y modelo de datos | Pendiente |
| 04 · Arquitectura | Contenedores, stack y despliegue | Pendiente |
| 05 · Calidad | Estrategia de tests, Quality Gate y Definition of Done | Pendiente |
| [Backlog](historias/backlog.md) | 10 épicas, 39 historias y 6 tareas técnicas, sincronizadas con Jira | v1.1 |

## Decisiones de arquitectura (ADR)

| # | Decisión | Estado |
|---|----------|--------|
| [0001](decisiones/0001-api-rest-y-spa.md) | Backend como API REST y frontend como SPA | Aceptada |
| [0002](decisiones/0002-react-typescript.md) | React + TypeScript (Vite) | Aceptada |
| [0003](decisiones/0003-postgresql.md) | PostgreSQL en lugar de MongoDB | Aceptada |
| [0004](decisiones/0004-despliegue.md) | Render + Neon + Vercel | Propuesta |
| [0005](decisiones/0005-quality-gate.md) | Quality Gate: cobertura ≥ 90 %, duplicación < 1 % | Aceptada |

## Jira

El backlog vive en [`historias/backlog.md`](historias/backlog.md) y se sincroniza con Jira (proyecto **IGOR**, clave `SCRUM`) así:

```powershell
$env:JIRA_EMAIL = "<correo de la cuenta Atlassian>"   # el token se lee de C:\Tokens\jira.txt o de $env:JIRA_TOKEN_FILE
.\scripts\jira-cargar-backlog.ps1 -DryRun              # muestra lo que haría
.\scripts\jira-cargar-backlog.ps1                      # crea o actualiza los issues
```

Cada issue lleva la etiqueta `ref-<ID>` (por ejemplo `ref-HU-1.1`), así que volver a correr el script **actualiza** los issues en vez de duplicarlos.
