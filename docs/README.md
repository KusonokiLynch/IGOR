# Documentación de IGOR

| Documento | Contenido | Estado |
|-----------|-----------|--------|
| [01 · Visión](01-vision.md) | Problema, propuesta, roles y alcance del MVP | Borrador v0.1 |
| 02 · Requisitos | Requisitos funcionales y no funcionales | Pendiente |
| 03 · Dominio | Entidades, estados y modelo de datos | Pendiente |
| 04 · Arquitectura | Contenedores, stack y despliegue | Pendiente |
| 05 · Calidad | Estrategia de tests, Quality Gate y Definition of Done | Pendiente |
| Historias | Épicas e historias de usuario (se cargan en Jira) | Pendiente |

## Decisiones de arquitectura (ADR)

| # | Decisión | Estado |
|---|----------|--------|
| [0001](decisiones/0001-api-rest-y-spa.md) | Backend como API REST y frontend como SPA | Aceptada |
| [0002](decisiones/0002-react-typescript.md) | React + TypeScript (Vite) | Aceptada |
| [0003](decisiones/0003-postgresql.md) | PostgreSQL en lugar de MongoDB | Aceptada |
| [0004](decisiones/0004-despliegue.md) | Render + Neon + Vercel | Propuesta |
| [0005](decisiones/0005-quality-gate.md) | Quality Gate: cobertura ≥ 90 %, duplicación < 1 % | Aceptada |
