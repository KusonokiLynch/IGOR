# Bitácora de IGOR

Registro de avances y decisiones, del más reciente al más antiguo.

## 2026-12-20
- **HU-1.3, API de sesión (rama `feat/login-diseno`):** módulo `com.igor.cuentas` con `POST`, `GET` y `DELETE /api/sesion`. Al entrar cambian el id de la sesión y el token CSRF. Bloqueo de 15 min al quinto fallo y máximo 20 peticiones por minuto por IP (RNF-SEG-04). 17 tests nuevos (47 en total).
- **Por qué los correos que no existen también se bloquean:** si solo se bloquearan los registrados, fallar 5 veces diría cuáles existen. Los que no tienen cuenta se cuentan en memoria (Caffeine); los reales, en la base.
- **Por qué el intento se suma antes de revisar la contraseña:** al revés, muchas peticiones simultáneas probarían más de 5 contraseñas. Hay un test con 10 a la vez.
- **Nuevo diseño del acceso, "la mesa":** el dueño lo escogió entre 3 mockups. Lo usan iniciar sesión, recuperar y activar. Letra Bricolage Grotesque en toda la app, cargada desde Google Fonts por decisión del dueño.
- **Dos subagentes nuevos** en `.claude/agents/`: `paco` (UX/UI) y `ramiro` (front y conexión con la API).
- **Primera cuenta de Director creada en Neon** directamente en la base, porque nadie más puede crear la primera. El nombre y el documento son provisionales.
- **T-10.5 terminada: primer despliegue completo.** PR #12 fusionado; GitHub probó y publicó front y back. Comprobado: salud OK directo y por Vercel, migración V1 aplicada en Neon, Swagger cerrado en producción, cookie de sesión segura y 401 sin sesión. Arranque del back: 116 s.
- **Publicación del back encendida en GitHub:** secreto `RENDER_DEPLOY_HOOK` guardado y variable `DESPLEGAR_BACKEND=true`. El primer despliegue sale al fusionar el PR #12.
- **Render limpio:** con el visto bueno del dueño se borraron las 4 variables de la app vieja (`MONGO_URI`, `MAIL_USER`, `MAIL_PASS`, `BREVO_API_KEY`). Solo quedan las tres `DB_*`.

## 2026-12-16
- **T-10.5 en revisión (rama `feat/t-10.5-despliegue`):** Dockerfile en dos etapas y sin usuario root, máximo 5 conexiones a la base, Vercel reenvía `/api` a Render y guía de despliegue en el ADR-0004. La imagen se probó en local en modo producción.
- **Render configurado:** se reutiliza el servicio que ya existía, porque está en Ohio. Conexión a Neon sin pooler (Flyway lo necesita), chequeo de salud en `/api/salud` y despliegue automático apagado, para que solo publique GitHub cuando pasen los tests.

## 2026-12-15
- **Mockups del Sprint 0** adjuntos en Jira (SCRUM-60, 7, 6, 59 y 8), como imagen y como HTML, en escritorio y celular. Por decisión del dueño no van en el repo.
- **Pantallas del Sprint 0 en React (rama `feat/e1-pantallas`):** iniciar sesión, activar cuenta, recuperar y cambiar contraseña, panel según el rol y crear cuenta. 57 tests y 98 % de cobertura.
- El back aún no tiene estos endpoints. El front define el contrato en `frontend/src/api/tipos.ts` y trae una API simulada (`npm run demo`) que no entra en la versión de producción.
- **Dos decisiones del dueño** (backlog v1.4, HU-1.1 y HU-1.3 actualizadas en Jira): las cuentas de Cliente quedan para otro sprint, con la ficha de la empresa (HU-2.2); y el login responde lo mismo si el correo no existe o si la cuenta está sin activar.

## 2026-12-11
- **T-10.3 en revisión (rama `feat/t-10.3-api`): se retiró el código viejo** (Mongo, Thymeleaf, correo con Gmail/Brevo, PDF; 56 clases y 35 plantillas). Sigue disponible en el historial de git y descrito en `docs/legado/`. El back ya no depende de MongoDB.
- **Esqueleto de la API:** `com.igor.compartido` con la seguridad base (todo exige sesión salvo `/api/salud` y `/api/csrf`; permisos por rol con `@PreAuthorize`; cookie de sesión HttpOnly, Secure, SameSite=Lax, 30 min), CSRF con el token guardado en la sesión del servidor (el front lo pide a `/api/csrf` y lo manda en la cabecera `X-CSRF-TOKEN`), contraseñas con BCrypt, errores en Problem Details sin stack traces y Swagger en `/api/docs/ui` solo con el perfil `dev`. Sin CORS: Vercel reenvía `/api` (ADR 0004). 16 tests nuevos (30 en total) y 100 % de cobertura en el código nuevo.
- **CSRF sin cookie legible por JavaScript:** Sonar marcó la cookie `XSRF-TOKEN` (no HttpOnly, regla S3330). En vez de aceptar la excepción, el dueño eligió guardar el token en la sesión y entregarlo en el cuerpo de `/api/csrf`. Quality Gate sin issues aceptados. Consecuencia para el front: pedir el token al arrancar y otra vez después de iniciar o cerrar sesión.
- **PR #8 fusionado:** el workflow publicó el front en Vercel por primera vez él solo.
- **PR #8 abierto** (`feat/t-10.1-ci`): primera corrida del CI en verde (tests y calidad ✅, análisis de Sonar ✅). Los despliegues salieron como "omitidos", como se esperaba: solo corren al fusionar a `main`. El token de GitHub necesitó el permiso `workflow` para poder subir `.github/workflows/`.

## 2026-12-09
- **Workflow de CI/CD armado (T-10.1), en revisión:** `.github/workflows/ci.yml` prueba back y front, manda la cobertura a Sonar y, en `main`, publica el front en Vercel. El despliegue del back queda apagado (variable `DESPLEGAR_BACKEND`) hasta retirar MongoDB. `.sonarcloud.properties` pasó a `sonar-project.properties`. Los secretos ya están en GitHub y el análisis automático de Sonar se apaga para usar el del workflow.
- **Frontend publicado en Vercel:** <https://igor-two-amber.vercel.app>. Base con React, Vite y MUI (inicio, 404, tests) en el PR #7 (fusionado). La primera vez se publicó con la CLI; en adelante lo hará el workflow.
- **T-10.2 implementada:** `docker-compose.yml` (PostgreSQL 18), Flyway con la V1, datos de ejemplo del perfil `dev` y 14 tests con Testcontainers. El código de Mongo sigue hasta T-10.3.
- **Librería de componentes: MUI**, elegida por el dueño frente a Mantine. Registrado en el ADR-0002; se usa a partir de T-10.4.

## 2026-12-08
- **Docker Desktop funcionando** (motor 29.10.1, WSL 2). Se alineó todo a **PostgreSQL 18**: Neon resultó ser 18.7, así que desarrollo y tests usan `postgres:18` (también 18.7). El esquema se volvió a validar en ese contenedor y pasaron los 25/25 casos. Se corrigieron el ADR-0004 (base `neondb`, no `igor`), el esquema, su README y el contexto.
- **Neon creado** en la cuenta del dueño: PostgreSQL 18.7 (base `neondb`), región Ohio (AWS US East 2). Render tendrá que quedar en la misma región. El prompt de conexión que ofrece Neon no se siguió: la app se conecta recién en T-10.5 y la cadena de conexión vive solo en `C:\Tokens\neon.txt` y en Render.
- **Desarrollo con Docker** (PostgreSQL 18 + Testcontainers) en lugar de una rama de Neon: los tests la necesitan igual, permite reiniciar la base sin miedo y no gasta horas de Neon. El equipo tiene 32 GB de RAM, virtualización y WSL.
- PR #6 fusionado. **Quality Gate de `main` en verde**: fiabilidad A, seguridad A, mantenibilidad A, hotspots revisados 100 % en el código nuevo. El código heredado queda como línea base (versión 0.1.0).
- **Esquema validado** en PostgreSQL 17.2 embebido: el DDL corre y pasan los 25 casos de `docs/esquema/pruebas.sql`. La prueba encontró un error real: `CHECK (... OR length(trim(motivo)) > 0)` dejaba pasar un motivo NULL (un CHECK con resultado NULL se aprueba). Corregido con `coalesce`. Explicado en la lección 2.
- `esquema.sql` adjunto en Jira **SCRUM-53** (T-10.2), con un comentario de resumen. Backlog sincronizado: HU-3.8 creada como **SCRUM-63**, 57 issues actualizados.
- **El repo es ahora la bóveda de Obsidian.** Configuración pensada para que los agentes naveguen leyendo lo mínimo:
  - `CLAUDE.md` en la raíz: mapa de navegación por IDs y reglas del repo.
  - Frontmatter (`id`, `tipo`, `estado`, `resumen`, `relacionados`) en todos los documentos de `docs/`.
  - `docs/README.md` reescrito como mapa de toda la documentación, con las convenciones de la bóveda.
  - Subagente `.claude/agents/explorador-docs.md` (solo lectura, Haiku) para búsquedas en la documentación.
  - `.claude/settings.json` bloquea la lectura de `CU/`; `.obsidian/` queda fuera de git.
  - Se borró la bóveda vacía `Obsidian/`.
- Documentado: `docs/esquema/README.md` (migraciones V1..V6), lección 2 de arquitectura (del dominio al esquema físico), 03-dominio v0.2 (ER alineado con el esquema; el diagrama muestra solo claves, las columnas viven en `esquema.sql`), backlog v1.3 (HU-3.8 nueva; prioridad en HU-3.1, 3.3, 3.4, 3.6 y 5.1; evidencia en HU-5.3), `legado/README` §5 con los 12 huecos decididos.
- La lección 1 se había subido a la rama del PR #5 después de fusionarlo y nunca llegó a `main`: se recupera en esta rama.
- **Las lecciones pasan a una sección propia, `aprendizaje/`, al mismo nivel que `docs/`** (docs = qué es el producto; aprendizaje = por qué y cómo se piensa). Tiene su mapa con una ruta de 9 lecciones de arquitectura, y se agrega la lección de IA 1 (documentación que los agentes navegan bien). IDs `LECCION-ARQ-NN` y `LECCION-IA-NN`.

## 2026-12-07
- PR #5 fusionado. El Quality Gate de `main` sigue rojo porque el análisis 0.1.0 fue la línea base; se pone verde con la próxima fusión.
- Huecos decididos: **prioridad** (urgencia del cliente + prioridad del Supervisor, 1..3), **solicitud de cambio** (`solicitud.tipo` = PROYECTO_NUEVO|CAMBIO + `proyecto_afectado_id`), **evidencia en tareas** (comentario interno + adjuntos), **motivo obligatorio** (en `evento_historial`, con CHECK).
- Primer borrador de `docs/esquema/esquema.sql` con todas las tablas del MVP, comentado como lección.

## 2026-12-04
- PR #5 revisado: sigue abierto (sin conflictos, Sonar del PR en verde); `main` sigue en rojo hasta fusionarlo. Se guardan las notas sobre las relaciones de la BD del original como lección 1 de arquitectura.
- Sonar: con el token se confirmó que el código nuevo se define como "previous version". Se declara `sonar.projectVersion=0.1.0` para que el código heredado quede como línea base. Los hotspots no se marcan: SonarQube Cloud solo ofrece FIXED o SAFE y ninguno es verdad.
- ADR 0006 propuesto: archivos de entregables en **Cloudflare R2** (10 GB gratis, descargas gratis, API S3) detrás de una interfaz propia. Se descartan el disco de Render (efímero en el plan gratuito) y guardarlos en Neon (1 GB por proyecto).
- **Rescate de `CU/`** (4 trimestres del original, ~75 archivos): 3 agentes en paralelo analizaron documentos, modelos UML/datos y arquitectura/UI. Resultado en `docs/legado/`. Diagnóstico: documentación, diagramas y app describían tres sistemas distintos (SQL Server vs MySQL vs MongoDB, 4 roles vs 3). `CU/` sigue fuera de git porque tiene datos personales reales y contraseñas.
- Con el rescate se escriben **02-requisitos** (33 RNF medibles + matriz rol × acción × alcance) y **03-dominio** (glosario, 12 reglas del negocio, ciclos de vida, ER de 19 tablas). La visión pasa a v0.3 con riesgos y criterios de éxito.
- Decisiones sobre los huecos del rescate: se agregan HU-4.8 (calendario de hitos, SCRUM-61), HU-7.3 (actividad de un usuario, SCRUM-62), metas por KPI en HU-8.1, confirmaciones en HU-1.6/3.6/4.6 y documento de identidad en HU-1.1. Los recursos materiales salen de la visión, no se agrega código de proyecto ni tarea de prueba de carga. Quedan pendientes 4 (prioridad, solicitud de cambio, evidencia en tareas, motivo obligatorio).
- PR #4 (monorepo) fusionado. Sonar falla en `main` (ver pendientes en proyecto.md): el código heredado cuenta como nuevo por el cambio de ruta. Los 8 hotspots son reales: CSRF desactivado, subidas de 50 MB, CORS abierto en 2 controllers y 3 `printStackTrace`.
- Render: con Root Directory = `backend` la imagen **se construye y la app arranca** (el monorepo funciona en Render). La app vieja cae al conectar a MongoDB: `Failed looking up SRV record for cluster0.mcejn1r` → el DNS no encuentra el cluster, **casi seguro fue eliminado** (pendiente confirmarlo con su dueño). No es un problema de configuración ni de código. Decidido: queda caída hasta el backend nuevo, y **todo lo de despliegue (Neon, Render) queda en pausa hasta revisar los diagramas** que enviará el dueño.
- Fusionados el PR #1 (código por módulos) y el PR #2 (documentación). El último commit de la rama de docs (E1 replanteada y `contexto/`) no alcanzó a entrar y se recupera en la rama `chore/monorepo`.
- **Monorepo:** el dueño eligió un solo repo con carpetas en lugar de varios repos o submódulos. El backend se mueve a `backend/`; `frontend/` se creará con React. Compila y pasan los 11 tests desde la nueva ubicación.
- PR #3 cerrado: quedó reemplazado por el PR #4.
- Sonar falló el PR #4 por duplicación 3,3 % (> 3 %): al mover el código, todo cuenta como nuevo, y casi toda la duplicación está en las plantillas Thymeleaf que se van a borrar. Se agrega `.sonarcloud.properties` con las rutas del monorepo y se excluyen las plantillas solo del cálculo de duplicación (motivo documentado en el archivo). Resultado: duplicación 0,7 %, **Quality Gate en verde**.
- Jira conectado (proyecto IGOR, clave `SCRUM`). Se borraron los 4 issues de ejemplo.
- Alcance decidido: **agencia con clientes externos**, tareas dentro del MVP, el cliente solo ve hitos, avance y entregables, aprobación en dos pasos (el Supervisor evalúa y el Director aprueba), **sin registro público**.
- Backlog escrito en `docs/historias/backlog.md` y cargado a Jira con `scripts/jira-cargar-backlog.ps1`. Si se vuelve a correr, actualiza sin duplicar (etiqueta `ref-<ID>`).
- **E1 replanteada** a pedido del dueño: se agregan **HU-1.1 Crear cuenta** (incluye cómo se crea el primer Director) y **HU-1.4 Panel de inicio según el rol**, que es la base sobre la que se monta todo lo demás. Las historias de E1 se renumeran.
- **Sprint 0** armado con HU-1.1 a HU-1.5 (crear cuenta → activar → login → panel → recuperar contraseña). Meta del sprint definida en Jira.
- Se crea esta carpeta `contexto/` para llevar el estado al día.
- Se espera del dueño: el documento de requisitos no funcionales y los diagramas que se tenían.
- El dueño pidió que la arquitectura se le **enseñe** paso a paso (es donde más falló el proyecto original).

## 2026-12-02
- Repo clonado y auditado. Hallazgos graves: credenciales en el historial público, cualquiera puede registrarse como DIRECTOR, sin autorización por rol, CSRF desactivado y borrados por GET, XSS en cronograma y documentos.
- PR #1 (`chore/organizar-repo`): limpieza del repo (`.gitignore`, logs de la JVM, Maven wrapper), reorganización como **MVC por módulos** (`com.igor`) y borrado de 21 archivos de código muerto.
- SonarQube Cloud (análisis automático) falló el PR por Reliability C: un `NullPointerException` real al editar un proyecto inexistente, una regex con backtracking y `now()` sin zona horaria. Corregidos y **Quality Gate en verde**.
- Decisiones de stack: API REST + **React + TypeScript**, **PostgreSQL** desde cero, despliegue propuesto en Render + Neon + Vercel, Quality Gate con cobertura ≥ 90 % y duplicación < 1 %.
- Documentación iniciada en `docs/`: visión y ADRs 0001 a 0005.
