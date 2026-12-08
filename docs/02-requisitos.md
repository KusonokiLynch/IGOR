---
id: DOC-02
tipo: requisitos
estado: borrador
version: 0.1
actualizado: 2026-12-04
resumen: "Requisitos funcionales (resumen), 33 RNF medibles con ID RNF-XXX-NN y la matriz de autorización por rol (§4)."
relacionados: [docs/01-vision.md, docs/03-dominio.md, docs/historias/backlog.md]
---

# 02 · Requisitos

> **Estado:** borrador v0.1 (2026-12-04) — construido a partir de la visión v0.2, el backlog y el [rescate del IGOR original](legado/README.md).

## 1. Cómo leer este documento

- Los **requisitos funcionales** son las historias de usuario del [backlog](historias/backlog.md); aquí solo se resumen por épica para no repetirlos.
- Los **requisitos no funcionales** (RNF) van completos en la sección 3. Cada uno tiene un **criterio verificable**: si no se puede comprobar, no es un requisito, es un deseo.
- La **matriz de autorización** (sección 4) dice qué puede hacer cada rol y **sobre qué datos**.

## 2. Requisitos funcionales (resumen)

| Épica | Qué cubre | Historias |
|---|---|---|
| E1 · Acceso y cuentas | Crear cuenta, activar, login, panel por rol, recuperar contraseña, administrar usuarios, perfil | HU-1.1 a HU-1.7 |
| E2 · Clientes | Empresas cliente y sus contactos | HU-2.1 a HU-2.3 |
| E3 · Solicitudes | Crear, evaluar, pedir información, aprobar o rechazar; comentarios | HU-3.1 a HU-3.7 |
| E4 · Proyectos y planificación | Planificación, hitos, equipo, vistas por rol, estados | HU-4.1 a HU-4.6 |
| E5 · Tareas | Crear y asignar, mis tareas, estados, avance calculado | HU-5.1 a HU-5.4 |
| E6 · Entregables | Subir con versiones, revisión interna, aprobación del cliente, descarga | HU-6.1 a HU-6.4 |
| E7 · Historial | Registro automático e inmutable, línea de tiempo | HU-7.1 a HU-7.2 |
| E8 · Reportes y KPI | Paneles con KPI calculados, PDF | HU-8.1 a HU-8.3 |
| E9 · Notificaciones | Correo, notificaciones en la app, preferencias | HU-9.1 a HU-9.3 |

## 3. Requisitos no funcionales

> La columna **Origen** indica de dónde viene cada requisito en el IGOR original (ver [informe-documentos](legado/informe-documentos.md#requisitos-no-funcionales-encontrados)). "Nuevo" significa que no estaba en el material viejo.

### 3.1 Seguridad

| ID | Requisito | Cómo se verifica | Origen |
|---|---|---|---|
| RNF-SEG-01 | Todo endpoint exige sesión, salvo login, activación de cuenta y recuperación de contraseña. Las reglas de acceso son **denegar por defecto**. | Test que recorre todos los endpoints sin sesión y espera 401 | Acta ("segura"), casos de uso ("estar logueado") |
| RNF-SEG-02 | La autorización se aplica **en el backend** por rol **y por alcance** (empresa del cliente, proyectos asignados), según la matriz de la sección 4. Ocultar un botón en la interfaz no cuenta como control. | Tests de acceso cruzado: un usuario intenta leer o modificar datos de otra empresa o de un proyecto ajeno y recibe 403 o 404 | Acta ("seguridad por roles"), 6 historias del T3 ("mezcla información de otros proyectos") |
| RNF-SEG-03 | Las contraseñas se guardan con hash adaptativo (BCrypt o Argon2). Nunca se escriben en logs ni se devuelven en la API. Política: mínimo 10 caracteres. | Revisión de código + test de que la respuesta de usuario no incluye la contraseña | Diccionario de datos (contraseña sin hash), app construida (texto plano) |
| RNF-SEG-04 | Tras 5 intentos fallidos de login, la cuenta se bloquea 15 minutos. Además hay límite de peticiones por IP en login y recuperación. | Test de integración | Nuevo (HU-1.3) |
| RNF-SEG-05 | Los enlaces de activación (72 h) y de recuperación (30 min) son de un solo uso; en la base de datos se guarda su hash, no el token. | Tests de expiración y reutilización | Registro ("confirmación de activación") |
| RNF-SEG-06 | Sesión con cookie `HttpOnly`, `Secure`, `SameSite=Lax`; protección CSRF activa; expiración por inactividad de 30 minutos. | Test de cabeceras + revisión de configuración | Nuevo (el original desactivaba CSRF) |
| RNF-SEG-07 | Los DTO de entrada solo exponen los campos editables (sin *mass assignment*): por ejemplo, nadie puede cambiar su propio rol desde "Editar perfil". | Test que envía campos extra y comprueba que se ignoran | HU-0016 del T3 |
| RNF-SEG-08 | Toda entrada se valida en el servidor (Bean Validation). Los archivos se validan por **tipo real** (no por extensión) y tamaño máximo de 25 MB. | Tests de validación | HU-0011 y HU-0015 del T3, casos de uso de Documentación |
| RNF-SEG-09 | Ningún secreto en el código, el repo ni el frontend: todos en variables de entorno. Ningún dato personal real en capturas, datos de prueba ni documentación. | Revisión del PR + análisis de SonarQube | Credenciales filtradas en el historial del original |
| RNF-SEG-10 | Todo el tráfico va por HTTPS; la conexión a la base de datos usa TLS. | Configuración de despliegue | Nuevo |
| RNF-SEG-11 | El usuario de base de datos de la aplicación no es dueño del esquema; las migraciones (Flyway) usan otro usuario. El usuario de la app no tiene permiso de `UPDATE` ni `DELETE` sobre la tabla de historial. | Script de permisos revisado | `Roles y Permisos.txt` (mínimo privilegio) |

### 3.2 Fiabilidad e integridad de datos

| ID | Requisito | Cómo se verifica | Origen |
|---|---|---|---|
| RNF-FIA-01 | Los errores de la API siguen un formato estándar (Problem Details, RFC 9457) y nunca muestran *stack traces*. | Test de un error forzado | Casos de uso de Recursos (E1, E2) |
| RNF-FIA-02 | Si falla un guardado, el formulario conserva lo escrito y ofrece reintentar. | Test E2E | Caso de uso de Recursos (E3: "ofrece intentar nuevamente") |
| RNF-FIA-03 | Las reglas de unicidad (correo, NIT, códigos) las garantiza la base de datos con `UNIQUE`; los botones de envío se deshabilitan mientras se procesa. | Test de doble envío | HU-01, 08, 09 y 11 raíz; HU-0019 y 0027 del T3 ("duplicados") |
| RNF-FIA-04 | Los valores derivados (avance de hito, KPI) se **calculan** a partir de los datos; no se guardan a mano. | Revisión del modelo de datos | HU-004 y 008 del T3 ("porcentaje diferente", "cronograma desactualizado") |
| RNF-FIA-05 | Las fechas y horas se guardan en UTC y se muestran en hora de Colombia (America/Bogota). | Test de conversión | Nuevo (bug de zona horaria detectado por Sonar) |
| RNF-FIA-06 | Si falla el envío de un correo, la acción del usuario no falla: el envío se reintenta. | Test con el servicio de correo caído | Nuevo (HU-9.1) |

### 3.3 Rendimiento y disponibilidad

| ID | Requisito | Cómo se verifica | Origen |
|---|---|---|---|
| RNF-REN-01 | Con 50 usuarios concurrentes, el percentil 95 de respuesta es menor de 500 ms en lecturas y de 1 s en escrituras (con el servidor ya despierto). | Prueba de carga antes de entregar el MVP (sin tarea propia en el backlog por decisión del 2026-12-04; se revisa al cerrar el MVP) | HU-16 raíz ("pruebas de carga y estrés") |
| RNF-REN-02 | Los intentos de login fallidos no degradan el servicio para los demás usuarios. | Escenario de la prueba de carga | HU-16 raíz |
| RNF-REN-03 | Los listados están paginados (máximo 50 elementos por página). | Revisión de la API | Nuevo |
| RNF-DIS-01 | Disponibilidad "best effort" del plan gratuito, documentada. Cuando la API está despertando (30–60 s en Render), el frontend muestra "Conectando con el servidor…" en vez de una pantalla en blanco. | Prueba manual con la API dormida | HU-001, 002, 004 y 006 del T3 ("plataforma no disponible") |

### 3.4 Usabilidad y accesibilidad

| ID | Requisito | Cómo se verifica | Origen |
|---|---|---|---|
| RNF-USA-01 | La interfaz funciona desde 360 px de ancho (celular) hasta escritorio. El portal del cliente se prueba en celular. | Pruebas en Chrome Android y Safari iOS | Acta ("plataforma responsiva") |
| RNF-USA-02 | Compatible con las 2 últimas versiones de Chrome, Edge, Firefox y Safari. | Prueba manual por versión | Sustentación (navegador HTML5) |
| RNF-USA-03 | Accesibilidad WCAG 2.1 AA básica: contraste, navegación con teclado, etiquetas en los campos. | Auditoría con Lighthouse ≥ 90 en accesibilidad | Acta ("interfaz intuitiva") |
| RNF-USA-04 | Cada pantalla contempla los estados **cargando, vacío, error y éxito**. | Revisión de diseño + tests de componentes | Wireframes y app original (sin estados) |
| RNF-USA-05 | Toda acción destructiva o irreversible pide confirmación y explica su impacto. | Test E2E | 7 historias del T3 ("doble confirmación") |
| RNF-USA-06 | Solo español en el MVP, con los textos de la interfaz centralizados para poder traducir después. | Revisión de código | Acta ("no incluye traducción") |

### 3.5 Mantenibilidad y calidad

| ID | Requisito | Cómo se verifica | Origen |
|---|---|---|---|
| RNF-MAN-01 | Quality Gate de SonarQube Cloud en código nuevo: cobertura ≥ 90 %, duplicación < 1 %, calificación A en fiabilidad, seguridad y mantenibilidad, 100 % de hotspots revisados. | GitHub Action en cada PR | [ADR 0005](decisiones/0005-quality-gate.md) |
| RNF-MAN-02 | El backend se organiza por módulos de negocio, sin dependencias circulares entre ellos. | Test de arquitectura (ArchUnit o Spring Modulith) | Lección del diagrama de paquetes original |
| RNF-MAN-03 | El esquema de base de datos se versiona con migraciones Flyway; nunca se modifica a mano. | Revisión del PR | Nuevo ([ADR 0003](decisiones/0003-postgresql.md)) |
| RNF-MAN-04 | La API está documentada con OpenAPI, generado desde el código. | `/swagger-ui` disponible en desarrollo | Lección "interfaces como contratos" |
| RNF-MAN-05 | Cero defectos bloqueantes abiertos al cerrar un sprint. | Revisión del sprint | Acta ("navegabilidad sin errores críticos") |
| RNF-MAN-06 | Toda acción relevante queda en el historial con actor, fecha, valores anterior y nuevo, y motivo cuando aplica. | Tests de HU-7.1 | Caso de uso de Recursos, HU-008 del T3 |

### 3.6 Restricciones

| ID | Restricción | Origen |
|---|---|---|
| RES-01 | Costo de infraestructura: $0 (planes gratuitos de Render, Neon y Vercel). | Acta (presupuesto $0) |
| RES-02 | Lo desarrolla una sola persona, con apoyo de IA. | Nuevo |
| RES-03 | Stack fijo: Spring Boot 3 + Java 21, React + TypeScript, PostgreSQL. | ADR 0001 a 0003 |
| RES-04 | Fuera del MVP: app móvil nativa, pagos, chat en tiempo real, integración con calendarios, multi-empresa. | Visión §4 y acta |

## 4. Matriz de autorización

**Alcance** indica sobre qué datos aplica el permiso:
- **Todos**: cualquier registro.
- **Su empresa**: solo los de la empresa cliente a la que pertenece el usuario.
- **Asignados**: solo los proyectos donde la persona es miembro o responsable.
- **Propios**: solo los que creó o tiene asignados la persona.
- **—**: sin permiso.

| Recurso · acción | Cliente | Trabajador | Supervisor | Director |
|---|---|---|---|---|
| Cuentas · crear, cambiar rol, desactivar | — | — | — | Todos |
| Cuentas · ver lista | — | — | Todos (solo lectura) | Todos |
| Mi perfil · editar | Propios | Propios | Propios | Propios |
| Empresas cliente · crear, editar, invitar contactos | — | — | — | Todos |
| Empresas cliente · ver ficha | Su empresa | — | Todos | Todos |
| Solicitudes · crear, responder información | Su empresa | — | — | — |
| Solicitudes · ver | Su empresa | — | Todos | Todos |
| Solicitudes · evaluar, recomendar, rechazar | — | — | Todos | — |
| Solicitudes · aprobar o rechazar recomendadas | — | — | — | Todos |
| Comentarios de solicitud · escribir | Su empresa | — | Todos | Todos |
| Proyectos · ver | Su empresa (sin datos internos) | Asignados | Todos | Todos |
| Proyectos · planificar, hitos, equipo, estado | — | — | Asignados (como responsable) | Todos |
| Tareas · ver | — | Asignados | Asignados | Todos |
| Tareas · crear, asignar, marcar "Hecha" | — | — | Asignados | Todos |
| Tareas · cambiar estado hasta "En revisión" | — | Propios | Asignados | Todos |
| Entregables · subir versión | — | Asignados | Asignados | — |
| Entregables · revisión interna | — | — | Asignados | Todos |
| Entregables · ver y descargar | Su empresa (solo publicados o aprobados) | Asignados | Asignados | Todos |
| Entregables · aprobar o pedir cambios | Su empresa | — | — | — |
| Historial · ver | Su empresa (solo eventos visibles al cliente) | — | Asignados | Todos |
| Historial · actividad de un usuario (HU-7.3) | — | — | — | Todos |
| Historial · modificar o borrar | — | — | — | — (nadie) |
| Calendario de hitos (HU-4.8) | — | — | Asignados (por defecto) | Todos |
| KPI · panel general | — | — | — | Todos |
| KPI · panel de sus proyectos | — | — | Asignados | Todos |
| Reporte PDF de proyecto | Su empresa (sin datos internos) | — | Asignados | Todos |

> Esta matriz se convierte en tests: por cada fila hay al menos un test que comprueba un acceso permitido y uno denegado.
