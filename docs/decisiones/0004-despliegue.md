---
id: ADR-0004
tipo: decision
estado: propuesta
actualizado: 2026-12-16
resumen: "Despliegue en Render (API), Neon (BD) y Vercel (frontend), todo en plan gratuito."
relacionados: [docs/decisiones/0006-almacenamiento-archivos.md]
---

# ADR 0004 · Despliegue: Render (API) + Neon (BD) + Vercel (frontend)

- **Estado:** Propuesta — revisar las condiciones de los planes gratuitos antes de aceptarla
- **Fecha:** 2026-12-02

## Decisión propuesta
| Pieza | Servicio | Motivo |
|-------|----------|--------|
| API Spring Boot | **Render** (Docker) | Ya se usa hoy; despliega el `Dockerfile` directamente |
| PostgreSQL | **Neon** | Postgres gratis que no vence, a diferencia del de Render |
| Frontend React | **Vercel** | Sirve archivos estáticos desde CDN; un despliegue por cada PR |

Vercel **reenvía `/api/*` a Render**, así el navegador ve un solo dominio. Eso evita los problemas de CORS y deja que la cookie de sesión funcione sin configuraciones especiales.

## Consecuencias aceptadas
- En el plan gratis, la API de Render se duerme si no tiene uso, y la primera petición después de eso tarda entre 30 y 60 segundos. El frontend debe mostrar un estado de "cargando".
- Las variables de entorno del frontend se fijan al compilar y son públicas, así que en el frontend nunca va un secreto.

## Configuración creada (2026-12-08)

| Pieza | Valor |
|---|---|
| Neon | Proyecto en la cuenta del dueño del producto · PostgreSQL **18** (18.7) · región **AWS US East 2 (Ohio)** · base `neondb` (la que Neon crea por defecto), rol `neondb_owner` |
| Render | Servicio `IGOR` (<https://igor-7enu.onrender.com>) · Docker · rama `main`, carpeta `backend` · **Ohio**, igual que Neon: la API consulta la base en cada petición y cruzar regiones suma latencia a todas ellas |

- La cadena de conexión (incluye la contraseña) vive **solo** en `C:\Tokens\neon.txt` del dueño y, al desplegar, en las variables de entorno de Render (RNF-SEG-09). Nunca en el repo ni en un `.env` del proyecto.
- **Neon es solo producción.** Desarrollo usa PostgreSQL 18 en Docker (`postgres:18`, misma versión que Neon) (`docker-compose`) y los tests, Testcontainers. Así las credenciales de producción nunca tocan el equipo de desarrollo y las horas de cómputo gratis de Neon se guardan para producción.

### Variables de entorno en Render

| Variable | Qué lleva |
|---|---|
| `DB_URL` | `jdbc:postgresql://<host>/neondb?sslmode=require`. El host va **sin** `-pooler`: Flyway bloquea la base mientras migra y eso no funciona bien a través del pooler |
| `DB_USER` | Rol de Neon |
| `DB_PASSWORD` | Contraseña de Neon |

`PORT` la pone Render. No se define perfil de Spring: sin `dev` no hay Swagger ni datos de ejemplo.

### Cómo se publica

1. Al fusionar a `main`, GitHub Actions corre los tests y el Quality Gate.
2. Si pasan, publica el front en Vercel y avisa a Render con el *deploy hook* (secreto `RENDER_DEPLOY_HOOK`). La variable `DESPLEGAR_BACKEND` enciende o apaga ese paso.
3. Render construye el `Dockerfile`; al arrancar, Flyway aplica las migraciones pendientes.
4. Render espera a que `/api/salud` responda. Si no responde, deja funcionando la versión anterior.

El despliegue automático de Render está **apagado**: publicaría sin esperar a los tests.
