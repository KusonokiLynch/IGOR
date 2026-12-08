---
id: LEGADO
tipo: legado
estado: aprobado
version: 1
actualizado: 2026-12-08
resumen: "Qué se rescata, corrige y descarta del IGOR original (SENA) y decisiones sobre los 12 huecos que encontró el rescate (§5)."
relacionados: [docs/legado/informe-modelos.md, docs/legado/informe-documentos.md, docs/legado/informe-arquitectura-ui.md]
---

# Rescate del IGOR original

> **Qué es esto:** el análisis de toda la documentación del IGOR original (proyecto de grado del SENA, 4 trimestres) para rescatar lo que sirve, corregir lo que estaba mal y descartar con criterio lo que no aplica.
> **Fecha:** 2026-12-04 · **Fuente:** carpeta `CU/`, que **no se sube al repo** porque algunas capturas tienen datos personales reales y contraseñas.

| Informe detallado | Qué cubre |
|---|---|
| [informe-documentos.md](informe-documentos.md) | Base del proyecto, 40 requisitos (RF01 a RF40), casos de uso extendidos, diccionario de datos, Scrum, patrones, historias del T3, roles y permisos, acta de constitución, sustentación |
| [informe-modelos.md](informe-modelos.md) | 6 diagramas de casos de uso, clases v1 y v2, MER, 3 modelos relacionales, diagramas de actividad y de secuencia |
| [informe-arquitectura-ui.md](informe-arquitectura-ui.md) | Diagramas de paquetes, componentes, despliegue y red, wireframes y capturas de la app construida |

---

## 1. Diagnóstico general

**La documentación, los diagramas y la app construida describen tres sistemas distintos.** No es un detalle: es la causa de fondo de casi todos los demás problemas.

| Aspecto | Documentos y diagramas | App construida |
|---|---|---|
| Base de datos | SQL Server (acta, modelos relacionales), MySQL (despliegue) | MongoDB |
| Roles | Director, Supervisor, Trabajador, Cliente | administrador, colaborador, cliente |
| "Petición" | Solicitud del cliente sobre su proyecto | "Motivo del permiso" (colección `permisos`) |
| Módulos | Pagos, zonas de trabajo, app móvil | No existen |
| KPI | Calculados a partir de las tareas | Calificación manual de 1 a 5 |

Los diagramas se hicieron **para entregarlos**, no para guiar la construcción. Por eso nadie los actualizó cuando el código tomó otro camino.

**La lección para el IGOR nuevo:** la documentación vive en el repo, junto al código, y se actualiza en el mismo PR que el cambio (*docs as code*). Cada decisión importante queda en un ADR.

---

## 2. Qué se rescata y a dónde va

| Del original | Se rescata | Cómo se mejora | Destino |
|---|---|---|---|---|
| Acta: "plataforma responsiva y segura", "seguridad por roles", "interfaz intuitiva", "sin errores críticos" | La intención | Se convierte en requisitos no funcionales **medibles** | [02-requisitos](../02-requisitos.md) §3 |
| 23 requisitos no funcionales implícitos (acta, historias T3, casos de uso, HU-16) | Todos | Cada uno con criterio verificable | [02-requisitos](../02-requisitos.md) §3 |
| `Roles y Permisos.txt` + permisos con colores en el diagrama de componentes | La idea de una matriz de permisos | Matriz **rol × acción × alcance**, aplicada en el backend y probada con tests. Se corrige el fallo: el cliente podía leer las tablas de **todos** los usuarios, contraseñas incluidas | [02-requisitos](../02-requisitos.md) §4 |
| Empresa 1:N Cliente (MER) | La relación | Empresa cliente con sus contactos (usuarios de rol Cliente) | [03-dominio](../03-dominio.md) |
| Modelo relacional 03 (tablas puente con cantidad) | Proyecto–Recurso con cantidad | Tabla `proyecto_recurso` | [03-dominio](../03-dominio.md) |
| Clases: Proyecto, Tarea, Documento, Versión | Las entidades | Proyecto → Hito → Tarea; Entregable con versiones y revisiones | [03-dominio](../03-dominio.md) |
| "Serial del proyecto" | Nada (se decidió no agregar un código de proyecto) | Ya no sirve como credencial: el acceso va por rol y pertenencia al proyecto | [03-dominio](../03-dominio.md) |
| Diagramas de actividad: "registra cambios → notifica" | El patrón | Eventos de dominio de Spring: Historial y Notificaciones escuchan, nadie los llama directamente | [04-arquitectura] (pendiente) |
| Patrones.docx: bus de eventos | La idea | La misma de arriba, con nombre y fundamento | [04-arquitectura] (pendiente) |
| Wireframes: portal del cliente, ficha del proyecto, línea de avances aprobada por el supervisor | El enfoque | Panel del cliente con hitos, avance y entregables (HU-4.5) | Frontend (T-10.4) |
| App construida: barra superior + menú lateral, listado → editar | El patrón de navegación | Layout por rol (HU-1.4), un mismo formulario para crear y editar | Frontend (T-10.4) |
| Acta: riesgos | Los riesgos | Reescritos para el contexto actual, cada uno con su mitigación | [01-vision](../01-vision.md) §9 |
| Acta / BASE PROYECTO: caso "TechNova" | El nombre | Agencia ficticia para los datos de demostración | T-10.2 |

## 3. Qué se descarta a propósito

| Del original | Por qué se descarta |
|---|---|
| Roles como subclases o tablas separadas (Cliente, Trabajador, Supervisor, Director) | No permite cambiar el rol de una persona (HU-1.6). El rol es una columna |
| KPI digitados a mano (calificación 1 a 5) | Los valores derivados se **calculan**; si se guardan a mano, se contradicen con los datos reales |
| "Serial" como forma de acceder a un proyecto | Es seguridad por oscuridad. Se reemplaza por rol + pertenencia al proyecto |
| Acciones de cada rol como columnas de tabla (`GestionarKPI LIST`) | Los permisos van en la matriz de autorización, no en el modelo de datos |
| Listas guardadas en columnas | Rompe la primera forma normal; se usan tablas puente |
| Pagos y facturación | Fuera del MVP. El diseño de `Pago` del modelo relacional 03 queda como referencia |
| Zonas de trabajo / recursos espaciales | Reemplazado por los miembros del proyecto |
| Vacantes y postulantes (RF37) | No pertenece al dominio |
| Flujo de "pedir permisos al Director" (RF20, RF30, RF38) | Los permisos son fijos por rol |
| Borrado físico de proyectos (RF40) | Los proyectos se **cancelan** con motivo; el historial se conserva |
| Diagrama de red de oficina (routers, impresora) | En una plataforma en la nube (PaaS) lo que importa son los límites de confianza, HTTPS, TLS y los secretos, no la red física |
| Procedimientos almacenados | La lógica vive en el backend, donde se prueba |

## 4. Lecciones de arquitectura

Ordenadas de mayor a menor impacto. Son la base del plan de aprendizaje en [aprendizaje/](../../aprendizaje/README.md).

1. **Una sola arquitectura, no un dibujo por entrega.** Diagramas, código e interfaz describen el mismo sistema; si cambia uno, cambia el otro en el mismo PR.
2. **Módulos por capacidad de negocio.** Se agrupa por lo que cambia junto (Solicitudes, Proyectos), no por tipo técnico (CRUD/GET/SET) ni por rol de usuario.
3. **Las interfaces son contratos.** En una API REST el contrato es OpenAPI con sus DTO, nunca las entidades internas.
4. **Las dependencias tienen dirección y no forman ciclos.** Se verifican con herramientas (ArchUnit o Spring Modulith), no se confían a un dibujo.
5. **Seguridad desde el diseño.** Contraseñas con hash, secretos fuera del código, datos personales fuera de capturas y repos, autorización centralizada.
6. **Un concepto, un nombre (lenguaje ubicuo).** "Solicitud" en la visión, el código, la base de datos y la pantalla; no "petición" en un lado y "permiso" en otro.
7. **La integridad de los datos la garantiza la base de datos.** Claves foráneas y `UNIQUE`, no arreglos duplicados en tres colecciones.
8. **Los datos derivados se calculan, no se guardan.**
9. **Cada diagrama responde una pregunta concreta**, con la notación correcta: protocolos en cada conexión, estereotipos estándar, nada que no aporte.
10. **Se documenta lo que se controla.** En la nube no se dibuja la red física.
11. **No se dibujan aspiraciones como si fueran hechos.** Móvil, pagos y zonas aparecían en los diagramas sin estar en el alcance.
12. **La interfaz se diseña por tareas y estados.** Cada pantalla contempla cargando, vacío, error y éxito.

## 5. Huecos que el rescate encontró en el backlog nuevo

El material viejo tenía ideas que la visión o el backlog actuales **no cubren**. Decisiones del dueño del producto (2026-12-04 y 2026-12-07):

| # | Idea | Origen | Propuesta | Decisión |
|---|---|---|---|---|
| 1 | **Prioridad** en solicitud, proyecto y tarea | RF07, RF29, todos los modelos | El cliente indica la urgencia y el Supervisor fija la prioridad; las bandejas ordenan por prioridad. *Recomendado* | ✅ Prioridad 1..3 en solicitud (urgencia del cliente + prioridad del Supervisor), proyecto y tarea (2026-12-07) |
| 2 | **Recursos que no son personas** (licencias, ambientes, equipos) | Clases, MER, modelo relacional 03 | La visión los promete y ninguna historia los cubre: o se agrega HU-4.7, o se corrige la visión | ❌ Fuera del MVP; se corrige la visión |
| 3 | **Solicitud de cambio** sobre un proyecto en curso | RF09, casos de uso de Proyectos | HU-3.8, con el mismo flujo de evaluación y aprobación | ✅ HU-3.8: `solicitud.tipo = CAMBIO` (2026-12-07) |
| 4 | **Evidencia y comentario** al enviar una tarea a revisión | RF11, RF18, `Tarea.evidencias` | Agregado a HU-5.3 | ✅ HU-5.3: comentario obligatorio + adjuntos (2026-12-07) |
| 5 | **Motivo** obligatorio al pausar, cancelar o rechazar | HU-008 del T3 | Se guarda en el historial | ✅ En `evento_historial.motivo`, exigido por la BD (2026-12-07) |
| 6 | **Calendario de hitos** de todos los proyectos | HU-18 "cronograma general" | HU-4.8 para Director y Supervisor (*Could*) | ✅ HU-4.8 |
| 7 | **Código legible del proyecto** (PRY-0001) | serialProyecto | Agregarlo a HU-3.6 | ❌ No se agrega |
| 8 | **Prueba de carga** básica | HU-16 | Tarea T-10.7 con k6 | ❌ Sin tarea propia; el RNF se revisa al cerrar el MVP |
| 9 | **Metas por KPI** (semáforo verde/rojo) | "Asignar objetivos" | Agregarlo a HU-8.1 (*Could*) | ✅ Escenario en HU-8.1 |
| 10 | **Confirmación** antes de acciones destructivas | 7 historias del T3 | Escenarios en HU-1.6, HU-3.6 y HU-4.6 | ✅ HU-1.6, HU-3.6, HU-4.6 |
| 11 | **Actividad por usuario** para el Director | HU-0038 | Filtro en el historial (*Could*) | ✅ HU-7.3 |
| 12 | **Documento de identidad** (tipo y número) | Usuario en todos los modelos | Campos en la cuenta | ✅ HU-1.1 |

## 6. Decisión técnica pendiente que dejó el rescate

**¿Dónde se guardan los archivos de los entregables?** El disco de Render en el plan gratuito **se borra en cada despliegue**. El IGOR original guardaba los archivos en una carpeta local del servidor, y en producción se habrían perdido. Hay que decidirlo con un ADR antes de la épica E6. Las opciones son guardarlos en la base de datos con un límite de tamaño, o usar un almacenamiento de objetos compatible con S3.
