---
id: ADR-0006
tipo: decision
estado: propuesta
actualizado: 2026-12-04
resumen: "Archivos de entregables en Cloudflare R2 (compatible con S3) detrás de la interfaz AlmacenArchivos; en PostgreSQL solo los metadatos."
relacionados: [docs/decisiones/0004-despliegue.md, docs/esquema/esquema.sql, docs/02-requisitos.md]
---

# ADR 0006 · Almacenamiento de archivos de los entregables

- **Estado:** Propuesta — pendiente de aprobación del dueño del producto
- **Fecha:** 2026-12-04

## Contexto

La épica E6 permite subir entregables (hasta 25 MB cada uno, con versiones). Hay que decidir **dónde viven esos archivos**.

- **Render, plan gratuito:** el disco del servicio es **efímero**. Todo lo que la app escribe en su carpeta se pierde en cada despliegue, reinicio o cuando el servicio se duerme por inactividad. Los discos persistentes solo existen en planes de pago.
- **El IGOR original** guardaba los archivos en una carpeta local del servidor (`uploads/`). En Render se habrían perdido con cada despliegue.
- **Neon, plan gratuito:** 1 GB de almacenamiento por proyecto. Si los archivos van dentro de PostgreSQL, unos cuarenta entregables de 25 MB llenan la base y desde ahí **falla cualquier escritura**, también las de usuarios, solicitudes o historial.

## Decisión propuesta

Guardar los archivos en un **almacenamiento de objetos compatible con S3**: **Cloudflare R2**. En PostgreSQL solo se guardan los **metadatos** (tabla `archivo`: nombre original, tipo, tamaño, hash y ruta en el almacén).

| Criterio | Cloudflare R2 (plan gratuito) |
|---|---|
| Almacenamiento | 10 GB al mes |
| Operaciones | 1 millón de escrituras y 10 millones de lecturas al mes |
| Tráfico de salida (descargas) | **Gratis**, sin límite |
| API | Compatible con S3: el código no queda atado a Cloudflare |

### Cómo se implementa

El backend define una **interfaz** propia, por ejemplo `AlmacenArchivos` con `guardar`, `obtener` y `eliminar`, y dos implementaciones:

- **`AlmacenLocal`**, que escribe en una carpeta. Se usa en desarrollo y en los tests.
- **`AlmacenS3`**, que usa el SDK de AWS apuntando a R2. Se usa en producción.

Cuál se activa lo decide la configuración (perfil de Spring), no el código. Las descargas pasan **por la API**, que primero comprueba los permisos (matriz de [02-requisitos](../02-requisitos.md) §4) y después entrega el archivo. Nunca se exponen enlaces públicos al almacén.

## Alternativas descartadas

| Alternativa | Por qué no |
|---|---|
| Carpeta local en Render | Se borra en cada despliegue |
| Disco persistente de Render | Solo existe en planes de pago (restricción RES-01: costo $0) |
| Archivos dentro de PostgreSQL (`bytea`) | Llena rápido el 1 GB de Neon y, al llenarse, bloquea toda la base de datos |
| Supabase Storage | 1 GB gratis y trae un ecosistema completo que no se usa |

## Consecuencias

- Hay que crear una cuenta en Cloudflare y un *bucket* de R2. Verificar al hacerlo si piden registrar un medio de pago aunque se use solo el plan gratuito.
- Dos credenciales nuevas (clave de acceso y secreto de R2) que viven **solo** en las variables de entorno de Render (RNF-SEG-09).
- Usar una interfaz propia es una **lección de arquitectura**: el dominio no depende de un proveedor concreto (inversión de dependencias). Si mañana se cambia R2 por AWS S3 o Backblaze, solo cambia la configuración.
- Se decide antes de la épica E6. El Sprint 0 no la necesita.
