---
id: LEGADO-DOCUMENTOS
tipo: legado
estado: aprobado
actualizado: 2026-12-04
resumen: "Rescate de los documentos de texto del original (actas, requisitos, historias del T3, patrones). Archivo largo: buscar por sección."
relacionados: [docs/legado/README.md, docs/01-vision.md, docs/02-requisitos.md]
---

# Informe: rescate de los documentos de texto de `CU/` (IGOR original) para el IGOR nuevo

> Alcance: documentos de texto y office de `CU/` (docx, xlsx, pptx y txt). No incluye los diagramas `.mdj`, `.drawio` ni los PNG sueltos, salvo las imágenes incrustadas en *Patrones.docx* y en la sustentación.
> Método: se extrajo el texto, las tablas y las filas de Excel de cada archivo de la carpeta `CU/` (que no se sube al repo porque contiene datos personales).
> Referencia del IGOR nuevo: `docs/01-vision.md` (v0.2), `docs/historias/backlog.md` (E1 a E10) y los ADR 0001 a 0005.
> Nota: `docs/02-requisitos`, `03-dominio`, `04-arquitectura` y `05-calidad` todavía no existen como archivos. Las asignaciones de abajo indican qué debería ir en cada uno cuando se escriban.

---

## Resumen ejecutivo

1. **El material viejo no tiene ningún requisito no funcional formal.** Ninguno de los documentos tiene una sección de RNF. Los pocos que hay salen implícitos de cuatro fuentes: el Acta (plataforma "responsiva y segura", "seguridad por roles", "navegabilidad sin errores críticos"), la HU-16 del Excel raíz (pruebas de carga), los escenarios 2 y 3 de las historias del T3 (disponibilidad, consistencia, formatos, confirmaciones) y la excepción E3 del CU de recursos (reintento al fallar el guardado). Abajo los consolido y los reescribo de forma medible.
2. **Los 40 requisitos funcionales (RF01 a RF40) mezclan el "qué" con el "cómo se identifica el usuario".** Casi todos dicen "mediante correo, documento y contraseña" o "mediante el serial del proyecto". Es decir, piden autenticarse otra vez en cada función en vez de usar la sesión y la autorización. Esto no se debe trasladar.
3. **El concepto viejo giraba en torno a recursos** ("Implementación de Gestión Orientada a Recursos": recursos humanos, temporales y espaciales, programas o software, zonas de trabajo y pagos). El concepto nuevo gira en torno a solicitudes, proyectos y entregables. La visión nueva (§5) dice que "Recursos" pasa a "**Equipo y recursos asignados al proyecto**", pero **el backlog no tiene ninguna historia de recursos**: HU-4.3 solo asigna trabajadores. Hay que resolver esa inconsistencia.
4. **El flujo de "petición de cambio sobre un proyecto en curso"** (RF09, CU de Gestión de Proyectos con buzón y aprobación en cadena Trabajador → Supervisor → Director) **no tiene un equivalente claro en el backlog nuevo**. Allí las solicitudes terminan cuando se crea el proyecto, y los "cambios solicitados" solo existen sobre los entregables.
5. **El archivo `Roles y Permisos.txt` tiene un fallo de seguridad de diseño.** Da al rol Cliente `SELECT` sobre las tablas completas `proyecto`, `pago`, `documento` y `usuario`, sin filtro por empresa, así que un cliente vería los datos de todos. En el IGOR nuevo el aislamiento por empresa y por asignación tiene que ser un RNF explícito y probado.
6. **Mucho texto copiado y pegado con errores.** La HU-009 del T3 habla de "estudiante, materia y profesor". Todos los criterios de las historias del T3 se titulan "Estar / No estar ubicado en la sede principal". El CU de Documentación del Supervisor repite el flujo del Cliente. En el diccionario, la tabla Pago tiene la descripción de Usuario. Hay inconsistencias de tecnología: SQL Server, MySQL y MongoDB aparecen como la base de datos según el documento.

---

## 1. `TRIMESTRE 1/BASE PROYECTO.docx`

### 1.1 Qué contiene
- **Nombre:** IGOR, "Implementación de Gestión Orientada a Recursos".
- **Lista de necesidades (34 líneas, con duplicados):** registrar usuario, consultar proyectos, validar proyecto, visualizar progreso, gestión de documentos, compartir calendario, asignar prioridades, solicitar cambios, acceder a recursos, documentar tareas, revisar tareas, consultar tareas, consultar programas, consultar recursos, reportar recursos, actualizar perfil, reportar trabajo, asignar tareas, revisar progreso, acceder a clientes, analizar datos, gestionar recursos, gestionar programas, acceder a KPI, ajustar prioridades. El bloque "asignar tareas … ajustar prioridades" aparece **dos veces** y "gestionar recursos" tres veces.
- **Actores:** Director, Supervisor, Trabajador y Cliente.
- **Módulos:** 1 Registro, 2 Gestión de proyectos, 3 Gestión de recursos, 4 Gestión de clientes, 5 Documentación, 6 Análisis y reportes.
- **40 requisitos funcionales**, agrupados por actor. El número final de cada RF es el módulo al que pertenece.
  - **Cliente (RF01 a RF09):**
    - RF01: registrar al usuario con correo, documento de identidad, nombres y apellidos y tipo de documento.
    - RF02: consultar proyectos por nombre, serial y fecha de inicio.
    - RF03: validar el proyecto con serial y fecha de inicio.
    - RF04: visualizar el progreso.
    - RF05: gestionar documentos "mediante documento de identidad, correo y contraseña".
    - RF06: compartir calendario para revisar cambios.
    - RF07: asignar prioridades "mediante el ingreso de procesos y proyectos".
    - RF08: ver el historial de cambios del proyecto.
    - RF09: solicitar cambios con serial, documento y contraseña.
  - **Trabajador (RF10 a RF20):**
    - RF10: acceder a recursos de apoyo.
    - RF11: documentar tareas con evidencias, fecha y tarea asignada.
    - RF12: revisar tareas asignadas.
    - RF13: consultar tareas pendientes y finalizadas.
    - RF14: consultar los programas disponibles.
    - RF15: consultar recursos disponibles por nombre y disponibilidad.
    - RF16: reportar recursos usados (nombre y cantidad).
    - RF17: actualizar el perfil.
    - RF18: reportar el trabajo con trabajo asignado, documento, fecha y evidencia.
    - RF19: revisar los objetivos por serial.
    - RF20: solicitar permisos al Director.
  - **Supervisor (RF21 a RF30):**
    - RF21: asignar tareas con material, identificación, correo y fecha de entrega.
    - RF22: revisar el progreso de las actividades.
    - RF23: acceder a los clientes por nombre, fecha de ingreso o código de proyecto.
    - RF24: analizar los datos de los proyectos.
    - RF25: gestionar recursos por serial y fechas.
    - RF26: revisar los programas disponibles.
    - RF27: acceder a los KPI "mediante los datos del programa y los reportes del trabajador".
    - RF28: gestionar versiones del proyecto.
    - RF29: ajustar las prioridades que fijó el cliente.
    - RF30: solicitar permisos al Director.
  - **Director (RF31 a RF40):**
    - RF31: gestionar recursos y su prioridad.
    - RF32: establecer los programas del proyecto.
    - RF33: gestionar KPI "y modificarlas según metas de presupuesto o variables".
    - RF34: asignar actores a un proyecto.
    - RF35: gestionar clientes con sus datos básicos, programas y proyectos.
    - RF36: gestionar la estructura del programa.
    - RF37: definir roles en la zona de trabajo "por medio de la información de empleados, roles, **vacantes y postulantes**".
    - RF38: gestionar los permisos solicitados.
    - RF39: "supervisar el sistema de información".
    - RF40: eliminar proyectos con serial y confirmación.
- **Planteamiento del problema:**
  - **Caso ficticio:** TechNova, empresa mediana de apps móviles y software a medida, 30 personas. Por la sobrecarga de proyectos simultáneos tiene una gestión deficiente del tiempo y de los recursos.
  - **Consecuencias:** desorganización, mala comunicación, uso innecesario de recursos, retrasos, pérdida de ganancias e insatisfacción del cliente.
- **Objetivo general:** un sistema integral de gestión de proyectos que, asignando recursos por prioridades, mejore la comunicación interna, la eficiencia y los tiempos de entrega.
- **Objetivos específicos:**
  - Analizar los errores comunes al desarrollar un proyecto.
  - Obtener información relevante.
  - Enfocar las prioridades según el impacto en el mercado interno.
  - Aplicar metodologías ágiles y un seguimiento ordenado de las tareas.
  - Establecer "relaciones en tiempo real con los clientes".
- **Segunda lista de RF reagrupados por módulo.** Es la misma lista de 40, ordenada por módulo.

### 1.2 Calidad, errores e inconsistencias
- **Los RF confunden los datos de entrada con la autenticación.** Por ejemplo, RF05, RF09, RF10, RF12 y RF17 piden "correo, identificación y contraseña" para funciones normales. Debería bastar la sesión iniciada más la autorización por rol.
- **El "serial del proyecto" como forma de búsqueda se repite en 15 RF.** Es un detalle de interfaz, no un requisito.
- **Hay RF que contradicen la visión nueva:**
  - RF01: el cliente "registra al usuario". El IGOR nuevo no tiene registro público; las cuentas se crean por invitación.
  - RF07: el cliente "asigna prioridades" a procesos. En el modelo nuevo el cliente no gestiona el trabajo interno.
  - RF37 se sale del producto: vacantes y postulantes son recursos humanos y reclutamiento.
- **Los RF son vagos o no se pueden verificar:**
  - RF39: "supervisar el sistema de información".
  - RF33: "gestionar KPIs … según metas de presupuesto".
  - RF36: "gestionar la estructura del programa".
  - RF03: "validar proyecto" (no se sabe qué se valida).
- **La agrupación por módulos es incoherente:**
  - RF04 (ver el progreso) quedó en Gestión de recursos.
  - RF17 (actualizar el perfil) y RF37 (roles) quedaron en Documentación.
  - RF06 (compartir calendario) y RF20 y RF30 (pedir permisos) quedaron en Análisis y reportes.
  - RF08 y RF09 (historial y cambios) quedaron en Gestión de clientes.
- **Hay duplicados:** RF20 y RF30 son la misma función para dos roles, y la lista de necesidades repite líneas.
- **"Programas" nunca se define.** Según el diccionario es "el software que se usa en el proyecto": licencias o herramientas.
- **Los objetivos específicos no son medibles.** "Analizar los errores más comunes" es un objetivo de investigación, no del producto.
- **No hay requisitos no funcionales ni restricciones.**

### 1.3 Qué se rescata y cómo se mejora
| Del documento | Destino en el IGOR nuevo | Mejora |
|---|---|---|
| Problema de TechNova (sobrecarga, desorganización, retrasos, cliente insatisfecho) | 01-vision §1 | La visión nueva ya lo cubre mejor (solicitudes perdidas, cliente sin visibilidad, documentos regados, director sin datos). Se puede usar a TechNova como **persona o caso de demo** para los datos de ejemplo (T-10.2, script de semillas). |
| RF02, RF04 y RF08 (el cliente consulta proyectos, avance e historial) | HU-4.4, HU-4.5, HU-7.2 | Ya están cubiertos, y mejor: con visibilidad limitada para el cliente. |
| RF09 (el cliente solicita cambios en un proyecto en curso) | **Falta.** Ver "Ideas que faltan", punto 2 | Modelarlo como una solicitud de tipo "Cambio" vinculada a un proyecto, con el mismo flujo de evaluación de E3. |
| RF07 y RF29 (prioridades) | E3 (HU-3.1, HU-3.3) | Agregar un campo **prioridad o urgencia** a la solicitud: el cliente la sugiere, el Supervisor la ajusta y la bandeja ordena por prioridad. Hoy la bandeja solo filtra por estado y antigüedad. |
| RF11 y RF18 (documentar tareas y reportar trabajo con evidencia) | E5 (HU-5.3) | Agregar comentarios y adjuntos o evidencia a la tarea, sobre todo al pasarla a "En revisión". |
| RF12 y RF13 (tareas asignadas, pendientes y finalizadas) | HU-5.2 | Ya está cubierto. |
| RF21 y RF22 (asignar tareas con fecha de entrega y revisar el progreso) | HU-5.1, HU-5.4, HU-8.2 | Ya está cubierto. "Material" no se usa. |
| RF23 y RF35 (acceder a clientes y gestionarlos) | E2 | Ya está cubierto. |
| RF27 y RF33 (KPI) | E8 | El concepto nuevo (KPI calculados) es superior. Se descarta "modificar KPI según metas de presupuesto", pero se puede rescatar la idea de **metas u objetivos por KPI** (por ejemplo, "objetivo: 90 % de proyectos a tiempo") como mejora Could de HU-8.1. |
| RF28 (versiones del proyecto) | E6 (versiones del entregable) | Queda reemplazado por el versionado de entregables. |
| RF15, RF16, RF25, RF26, RF31 y RF32 (recursos y programas) | **Inconsistencia** entre la visión §5 y el backlog | Decidir si va (por ejemplo, HU-4.7 "Asignar recursos al proyecto": licencias, equipos o ambientes, Could) o quitarlo de la visión. Ver "Ideas que faltan", punto 1. |
| RF17 (actualizar el perfil) | HU-1.7 | Ya está cubierto. |
| RF34 (asignar actores a un proyecto) | HU-4.3 | Ya está cubierto. Allí lo hace el Supervisor. |
| RF40 (eliminar proyectos con confirmación) | HU-4.6 (Cancelado) y 03-dominio | Escribir en 03-dominio la regla "**los proyectos no se borran físicamente**: se cancelan o se archivan, para conservar la auditoría". |
| RF20, RF30 y RF38 (pedir permisos al Director) | Se descarta | Los permisos deben salir de un diseño de roles claro, no de un flujo de "pedir permiso". Como mucho se reflejan en las aprobaciones ya diseñadas (HU-3.6). |
| RF37 (vacantes y postulantes) | Se descarta | Fuera del dominio. |
| Objetivo "relaciones en tiempo real con los clientes" | 01-vision, fuera del MVP | El chat en tiempo real ya está fuera del MVP. Lo cubren HU-9.2 (notificaciones en la app) y HU-3.7 (comentarios). |

---

## 2. `TRIMESTRE 1/CASOS DE USO EXTENDIDOS/CASOS DE USO EXTENDIDOS.docx` y `Casos de uso extendido.xlsx`

### 2.1 Qué contiene
Cada caso de uso tiene la plantilla Nombre, Actor, Objetivo asociado, Requerimiento asociado, Descripción, Precondición, Secuencia normal, Postcondición y Excepción.

**En el docx (11 CU):**
- **Gestión de Proyectos, Cliente** (RF02, RF03, RF07): el cliente ve la lista de sus proyectos, entra a uno, ve el progreso junto a una pestaña de "petición de modificación o asignación de prioridades" y **envía una petición**. El sistema la guarda.
- **Gestión de Proyectos, Trabajador** (RF12, RF13, RF19): el trabajador abre el **buzón de peticiones** del menú superior, ve los proyectos con cambios pedidos y la petición del cliente, hace la modificación y responde con un comentario. El sistema envía el comentario **al cliente y al supervisor**. Postcondición: "el trabajador solo podrá efectuar cambios si los acepta el supervisor".
- **Gestión de Proyectos, Supervisor** (RF21, RF22, RF28, RF29): el sistema le **notifica** la petición. El supervisor ve la petición y el cambio que hizo el trabajador, y lo **aprueba o no**. El sistema ofrece "mantener cambios, no mantenerlos o dejar para analizar". El supervisor comenta y el sistema envía el comentario al cliente y al director. Postcondición: "el supervisor solo podrá efectuar cambios si lo acepta el director".
- **Gestión de Proyectos, Director** (RF34, RF36, RF40): el mismo flujo de aprobación que el Supervisor.
- **Gestión de recursos, Supervisor** (RF25). Es el CU **mejor escrito**:
  - Precondiciones: estar autenticado y tener acceso al proyecto.
  - Flujo: entrar a recursos, elegir el proyecto, ver los recursos asignados, revisar la disponibilidad, agregar, eliminar o ajustar, guardar y confirmar.
  - Postcondiciones: recursos actualizados y **"se registra un historial de cambios"**.
  - Excepciones: **E1** sin acceso, mensaje de error; **E2** el proyecto no existe, se notifica; **E3** falla el guardado, se notifica y **se ofrece reintentar**.
- **Documentación, Cliente** (RF05): sube "papeleo" del proyecto.
- **Documentación, Trabajador** (RF11, RF17): sube documentación y **notifica al cliente**.
- **Documentación, Supervisor** (RF11, RF17): el flujo es **copia exacta** del CU de Gestión de Proyectos del Cliente.
- **Análisis y Reportes, Cliente** (RF06 "compartir cronograma"): elige con quién compartir y el sistema comparte.
- **Análisis y Reportes, Trabajador** (RF16, RF18): crea un informe a partir de los datos del proyecto. Excepciones: E1 datos incompletos, E2 error de procesamiento.
- **Análisis y Reportes, Supervisor** (RF20, RF24, RF27, RF30): carga un reporte en la "bandeja de reportes".

**El xlsx agrega:**
- **Registro de interactores** (RF01). Precondición: "**Haber recibido confirmación de activación de usuario**". Flujo: abrir la app, elegir entre iniciar sesión o registrarse y llegar al menú principal.
- **Gestión de clientes** (actores Trabajador y Supervisor; RF23, RF35). Objetivo: "verificar información de clientes y proyectos". Flujo: entrar a Clientes, buscar, ver los clientes asociados y seleccionar uno.
- **Documentación, Director** (RF37).
- El resto son los mismos CU del docx, con variantes de redacción.

### 2.2 Calidad, errores e inconsistencias
- **La numeración de pasos está mal:**
  - En el CU del Director: 1, 4, 3, 4, 5…
  - En el xlsx, los pasos del cliente empiezan "1, 4, 3, 4…".
  - En el CU del Director, el paso 9 terminó metido en la Postcondición.
- **Las excepciones son placeholders.** Dicen "modificar" o "." en casi todos los CU, salvo Recursos y Análisis (Trabajador).
- **Las descripciones no corresponden al actor.** La Documentación del Trabajador y la del Supervisor dicen "permitirá al **cliente**…". El flujo de Documentación del Supervisor es el del cliente.
- **Los RF no corresponden al actor.** En Análisis del Supervisor, RF20 ("trabajador solicita permisos") aparece reescrito como "supervisor", y RF24 cambia de "analizar" a "**autorizar** el uso de los datos". Así, el RF del docx base y el del CU no coinciden.
- **La regla de aprobación en cadena no es coherente:**
  - El trabajador modifica el proyecto **antes** de que el supervisor apruebe, pero la postcondición dice que solo puede hacerlo si el supervisor acepta.
  - Al final no se sabe quién tiene la última palabra (¿supervisor o director?).
  - El CU del Director tiene el mismo flujo, y "lo envía al cliente y **al director**" aunque el actor ya es el director.
- **Hay una postcondición basura en el xlsx (Recursos, R36):** "6. El cliente hace clic en 'más opciones' 7. El cliente contacta a un supervisor…".
- **Los CU describen la interfaz** ("clickeando en la parte superior del menú", "cierra la ventana") y no el comportamiento.
- **La precondición del Registro contradice el flujo.** Exige una cuenta ya activada, pero el flujo ofrece "registrarse".

### 2.3 Qué se rescata y cómo se mejora
| Del documento | Destino | Mejora |
|---|---|---|
| Excepciones E1, E2 y E3 del CU de recursos (sin permiso, recurso inexistente, error al guardar con reintento) | **02-requisitos (RNF de manejo de errores)** y T-10.3 | Volverlo una regla transversal: 403 sin permiso, 404 si no existe, y error recuperable con mensaje claro, sin perder lo que el usuario digitó. Ya encaja con "Problem Details" de T-10.3. |
| Postcondición "se registra un historial de cambios" | HU-7.1 | Ya está cubierto. Sirve para confirmar que la auditoría era un requisito desde el T1. |
| Aprobación en cadena (Trabajador → Supervisor → Cliente o Director) | HU-6.2 y HU-6.3 (entregables), HU-3.4 y HU-3.6 (solicitudes) | El backlog nuevo lo resuelve mejor: revisión interna del Supervisor y luego aprobación del cliente, y evaluación del Supervisor y luego aprobación del Director. Conviene documentar la máquina de estados en 03-dominio. |
| "Buzón de peticiones" del trabajador y del supervisor | HU-3.3 (bandeja de solicitudes) y HU-9.2 (notificaciones en la app) | Ya está cubierto. Falta el caso de una petición sobre un proyecto ya en curso (ver "Ideas que faltan", punto 2). |
| "El trabajador sube documentación y notifica al cliente" | HU-6.1 y HU-9.1 | El modelo nuevo es más seguro: el entregable pasa primero por la revisión interna y el cliente no ve borradores. |
| Opción "dejar para analizar" del supervisor | E3 | Ya existe como el estado "En evaluación" o "Información solicitada". |
| Precondición "haber recibido confirmación de activación" | HU-1.2 | Coincide con la activación por invitación. Se elimina la opción de "registrarse". |
| Cliente "comparte cronograma" con otras personas | HU-2.2 (Could) | Idea: que el **contacto principal del cliente** pueda invitar a colegas de su propia empresa. Hoy solo lo hace el Director. |

---

## 3. `TRIMESTRE 2/DICCIONARIO DE DATOS/DICCIONARIO DE DATOS.xlsx`

### 3.1 Qué contiene
Una hoja ("H") con 14 tablas. En cada una aparecen atributo, tipo, tamaño y descripción. La fecha 45633 equivale al 7-dic-2024.

| Tabla | Atributos |
|---|---|
| **Proyecto** | serialProyecto VARCHAR(50), nombreProyecto VARCHAR(255), fechaInicio DATE, fechaFin DATE, estadoProyecto VARCHAR(50) ("Inactivo, en desarrollo o finalizado"), prioridadProyecto INT, versionProyecto LIST, recursos LIST, programas LIST, tareasProyecto LIST |
| **Software** | ID INT, Nombre VARCHAR(255), Descripción VARCHAR(MAX), Prioridad INT, ID Proyecto INT, FechaImplementación DATE |
| **Empresa** | idEmpresa, idCliente, numeroTrabajadores, idProyecto, idDocumentacion (todos INT) |
| **Estado** | ID Estado INT ("activo/inactivo") |
| **Pago** (1.ª versión) | ID Pago INT, Monto NUMERIC, FechaEstimadaPago DATE ("mensual"), ID Cliente INT |
| **Documentación** | Nombre VARCHAR(75), Tipo VARCHAR(50) ("análisis o reportes"), FechaCreacion DATE, Estado VARCHAR(50) (activo o inactivo), Propietario VARCHAR(100) |
| **Zona trabajo** | IDZona INT, NombreZona VARCHAR(100), IDTrabajadores INT |
| **Director** | IdDirector INT, ZonasCargo LIST, GestionarProyecto INT, GestionarEstructura LIST, EliminarProyecto LIST, GestionarRecursos LIST, EstablecerProgramas VARCHAR(50), GestionarClientes LIST, DefinirRoles LIST, GestionarKPI LIST, GestionarPermisos VARCHAR(50), ID Proyecto INT |
| **Versiones** | IDVersion INT, FechaCreacion DATE, Descripcion VARCHAR(MAX), Estado VARCHAR(75) |
| **Recursos** | Nombre VARCHAR(85), Código INT, Estado VARCHAR(50) (disponible o no), Tipo VARCHAR(75), Cantidad INT |
| **Supervisor** | IdSupervisor, ProyectoSupervision, AsignarTareas, RevisarTareas, DefinirRoles, GestionarPermisos, DocumentarTareas, GenerarReporte |
| **Tarea** | IdTarea INT(85), Descripción VARCHAR, FechaAsignacion DATE, FechaEntrega DATE, Estado INT(75), RecursosAsignados INT(100) |
| **Trabajador** | IdTrabajador, Cargo VARCHAR(255), RevisarTareas (dos veces), ConsultarTareas, DocumentarTareas, GenerarReporte |
| **Cliente** | IdCliente, Proyectos INT, AsignarTareas, ConsultarProyectos, ValidarProyectos, AsignarPrioridades, VisualizarProgreso, SolicitarCambios, CompartirCronograma |
| **Usuario** | idUsuario INT, correoUsuario VARCHAR(255), documentoUsuario INT, nombreUsuario VARCHAR(100), tipoDocumento VARCHAR(50) ("NIT o CC"), contraseñaUsuario VARCHAR(255), fechaRegistro DATE, estado VARCHAR(50) ("activo, en uso o inactivo") |
| **Pago** (2.ª versión) | idCliente, idPago, fechaEstimada |

### 3.2 Calidad, errores e inconsistencias
- **Error conceptual grave: las tablas de rol tienen las acciones como columnas.** Director, Supervisor, Trabajador y Cliente tienen columnas como GestionarProyecto, EliminarProyecto o AsignarTareas, con tipo LIST o VARCHAR(MAX). Se confunden los **permisos o casos de uso** con los **atributos de datos**.
- **"LIST" no es un tipo SQL.** Las listas (versiones, recursos, tareas) tendrían que ser relaciones 1:N o N:M.
- **Las cardinalidades están mal:**
  - `Empresa.idCliente`, `idProyecto` e `idDocumentacion` son un solo INT, pero una empresa tiene muchos proyectos.
  - `ZonaTrabajo.IDTrabajadores` es un INT.
  - `Empresa.numeroTrabajadores` es un dato derivado guardado.
- **Hay tipos incorrectos:**
  - `documentoUsuario INT`: se pierden los ceros a la izquierda, se desborda con NIT o pasaporte y no admite letras.
  - `Tarea.Estado INT` de tamaño 75, y `IdTarea INT` de tamaño 85: los tamaños no tienen sentido para INT.
- **Las descripciones están copiadas y pegadas:**
  - Pago (2.ª versión): "todo lo relacionado a los usuarios".
  - Director.ZonasCargo: "Contiene el nombre del software".
  - Tarea.Descripción: "Breve descripción del **proyecto**".
  - Tarea.Estado: "estado del **recurso**".
  - GestionarKPI: "Muestra" (la frase quedó cortada).
- **`tipoDocumento` "NIT o CC" en Usuario** mezcla la persona natural con la empresa.
- **`contraseñaUsuario VARCHAR(255)` sin decir nada de hash.** Implícitamente se guarda la contraseña tal cual.
- **Faltan cosas:** no hay claves foráneas, restricciones, nulabilidad ni unicidad (correo y serial deberían ser UNIQUE). La tabla Estado no tiene nombre, solo ID. Pago está duplicada con atributos distintos. Versiones.Estado se describe como "si tiene buenas condiciones o si no".
- **No coincide con el modelo relacional de la sustentación.** Allí hay `especialidad` en Trabajador, tablas puente ProyectoRecurso, TareaRecurso, ProyectoVersion y TrabajadorZona, y `id_programa` en Proyecto (ver la sección 9).

### 3.3 Qué se rescata y cómo se mejora (→ 03-dominio y T-10.2 Flyway)
- **Usuario:** correo (UNIQUE), nombre, estado (Pendiente de activación, Activo o Desactivado, como en HU-1.6) y fecha de registro. Se rescata **tipo y número de documento** si se quiere el contexto colombiano: número como `VARCHAR(20)`, tipo con valores CC, CE, PAS y TI, y el **NIT solo en la empresa cliente** (HU-2.1 ya lo tiene). La contraseña se guarda **con hash** (BCrypt o Argon2) en `password_hash`; nunca en claro.
- **Proyecto:** el serial pasa a ser un **código legible y único** (por ejemplo PRY-0012, análogo a SOL-0042 de HU-3.1), más nombre, fechas de inicio y fin, estado (enum de E4) y **prioridad** (ver "Ideas que faltan", punto 3).
- **Tarea:** fecha de asignación y **fecha de entrega** (HU-5.2 ordena por fecha límite) y estado como enum (E5). "RecursosAsignados" se descarta.
- **Documentación:** se convierte en Entregable y VersionEntregable (E6). Se conservan nombre, tipo, fecha de creación, estado y propietario (= `subido_por`).
- **Recursos:** nombre, código, tipo, estado (disponible o no) y cantidad. **Solo si** se decide incluir recursos (ver "Ideas que faltan", punto 1).
- **Pago:** monto y fecha estimada. Es facturación, que queda **fuera del MVP**. Solo se anota como trabajo futuro.
- **Lección para 03-dominio:** los permisos van en una **matriz de autorización** (rol × acción × alcance) dentro de 02-requisitos o 04-arquitectura, **no** en columnas de tablas.

---

## 4. `TRIMESTRE 3/METODOLOGIA SCRUM.docx`

### 4.1 Qué contiene
- **Definición genérica de Scrum:** marco de trabajo incremental, equipos autoorganizados ("la calidad se basa en el conocimiento tácito más que en los procesos") y fases solapadas en lugar de cascada.
- **Herramientas:** **Jira** (el tablero une al equipo, con entrega iterativa e incremental) y **Planner** (estructura visual de los sprints, prioridades y seguimiento).
- **Roles:**
  - **Scrum Master:** vigila las reglas y da condiciones al equipo.
  - **Product Owner:** define las expectativas, registra los cambios y mantiene la lista de tareas con metas.
  - **Scrum Team:** de 3 a 9 personas que se autoasignan las tareas.
  - **Roles auxiliares:** clientes, gerentes y ejecutivos que consultan y dan retroalimentación.

### 4.2 Calidad, errores e inconsistencias
- **Es teoría genérica copiada y no dice cómo se aplicó en IGOR.** No tiene duración de sprint, eventos (Planning, Daily, Review, Retrospective), artefactos (Product Backlog, Sprint Backlog, Incremento), Definition of Done ni Definition of Ready, estimación ni métricas.
- **No asigna los roles a personas del equipo.**
- **El tamaño del equipo está desactualizado.** "De 3 a 9" viene de la Guía Scrum anterior a 2020; la actual dice 10 personas o menos.
- **Propone dos herramientas que se solapan** (Jira y Planner) sin elegir una.

### 4.3 Qué se rescata y cómo se mejora (→ docs/README o una sección "Proceso" en 05-calidad)
- **Se conserva Jira:** el backlog nuevo ya se carga en Jira (proyecto IGOR, clave `SCRUM`).
- **Adaptar Scrum a un desarrollador solo con IA y documentarlo:**
  - Sprints de 1 o 2 semanas, con un objetivo de sprint.
  - Planning y Review ligeros, documentados en un archivo del repo; sin Daily.
  - **Definition of Ready:** la historia tiene criterios en Gherkin y prioridad (Must, Should o Could).
  - **Definition of Done:** el PR pasa CI y el Quality Gate (cobertura ≥ 90 %, duplicación < 1 %, A en fiabilidad, seguridad y mantenibilidad, y 100 % de hotspots revisados, ADR 0005), está desplegado en el entorno de preview y la historia está cerrada en Jira.
  - **Product Owner y equipo:** la misma persona. El "rol auxiliar" (cliente) es quien valida en la demo.

---

## 5. `TRIMESTRE 3/PATRONES/Patrones.docx`

### 5.1 Qué contiene
Definiciones cortas de seis patrones de arquitectura, cada uno con una imagen genérica sacada de internet:
1. **Capas:** presentación, negocio y acceso a datos. La imagen muestra la capa de interfaz → negocio → datos → BD, con una "Capa de Entidades" transversal.
2. **Cliente/servidor:** varios clientes y un servidor, con el correo como ejemplo. La imagen muestra cliente y servidor sobre TCP/IP.
3. **"Patrón Intermedio" (Broker):** intermediario de llamadas entre entidades sin relación directa. La imagen es "Broker pattern": un cliente, un broker y tres servidores.
4. **"Patrón bus de intermedio" (bus de eventos):** fuente de evento, canal, bus y escucha, "usado en Android y en notificaciones". La imagen muestra 2 fuentes, 2 canales y 2 listeners.
5. **"Patrón Vista Controlador" (MVC):** modelo, vista y controlador. La imagen es el triángulo clásico.
6. **Pizarra (Blackboard).** La imagen es la clase Blackboard con KnowledgeSource y Control.
- Al final queda el título "diagrama de componentes" **sin contenido**.

### 5.2 Calidad, errores e inconsistencias
- **No justifica cuál patrón se aplica a IGOR ni por qué.** Es un glosario.
- **La descripción de la Pizarra es incorrecta.** Dice que funciona "como la inteligencia artificial, que aprende por sí misma". En realidad es un repositorio compartido sobre el que varias fuentes de conocimiento escriben de forma incremental, coordinadas por un control. No implica aprendizaje automático.
- **Los nombres están traducidos a medias o mal:** "Patrón Intermedio" es Broker, "bus de intermedio" es *Event Bus* y "Patrón Vista Controlador" omite el Modelo.
- **Las imágenes no son de IGOR**, son diagramas genéricos, y la sección final quedó vacía.

### 5.3 Qué se rescata y cómo se mejora (→ 04-arquitectura)
- **Cliente-servidor y capas:** es lo que el IGOR nuevo aplica, con el SPA de React como cliente (ADR 0001 y 0002) y la API REST organizada **por módulos de negocio** (`com.igor.<modulo>`). Dentro de cada módulo van las capas controller → service → repository, con DTO en el borde. 04-arquitectura debe decirlo explícitamente: **capas dentro de cada módulo**, no capas globales.
- **Bus de eventos (*Observer* o *publish-subscribe*):** muy útil para IGOR. Usar **eventos de dominio de Spring** (`ApplicationEventPublisher` y `@TransactionalEventListener`) para que Solicitudes, Proyectos y Entregables **publiquen** hechos como "SolicitudEvaluada" o "EntregablePublicado", y para que **Historial (E7)** y **Notificaciones (E9)** los escuchen sin acoplarse. Esto también ayuda a mantener la duplicación por debajo del 1 % (ADR 0005), porque la lógica de auditoría y de correo no se repite en cada servicio.
- **MVC:** en el backend nuevo ya no aplica (no hay vistas). En el frontend, React separa componentes de presentación, hooks y estado. Mencionarlo solo como contexto histórico.
- **Broker y Pizarra:** se descartan, porque no aplican a IGOR.

---

## 6. `TRIMESTRE 3/HISTORIAS DE USUARIO/Historias de Usuario.xlsx` (T3)

### 6.1 Qué contiene
Plantilla de pmoinformatica.com con estas columnas: ID, rol, funcionalidad, razón, número de escenario, título del criterio, contexto, evento y resultado esperado. Tiene **40 historias**, cada una con 3 escenarios, y las historias siguen los RF01 a RF40 casi 1:1.
- **Cliente, HU-001 a HU-009:**
  - HU-001: consultar proyectos.
  - HU-002: registrar usuario por correo.
  - HU-003: validar el proyecto con serial y fecha.
  - HU-004: ver el progreso.
  - HU-005: gestionar documentos.
  - HU-006: compartir calendario.
  - HU-007: asignar prioridades y tareas.
  - HU-008: ver el historial de cambios ("fecha, qué cambio y debido a qué").
  - HU-009: solicitar cambios.
- **Trabajador, HU-0010 a HU-0019 y HU-0040:**
  - HU-0010: recursos de apoyo.
  - HU-0011: documentar tareas.
  - HU-0012: revisar tareas.
  - HU-0013 (aparece **dos veces**): tareas pendientes y finalizadas, y programas disponibles.
  - HU-0014: recursos disponibles.
  - HU-0015: reportar recursos.
  - HU-0016: actualizar el perfil.
  - HU-0017: reportar trabajo.
  - HU-0018: objetivos.
  - HU-0019: pedir permisos.
  - HU-0040: reportar recursos. **Duplica** HU-0015.
- **Supervisor, HU-0020 a HU-0029:**
  - HU-0020: asignar tareas.
  - HU-0021: progreso.
  - HU-0022: clientes.
  - HU-0023: analizar datos y documentos.
  - HU-0024: gestionar recursos.
  - HU-0025: programas.
  - HU-0026: KPI.
  - HU-0027: versiones.
  - HU-0028: ajustar prioridades.
  - HU-0029: pedir permisos.
- **Director, HU-0030 a HU-0039:**
  - HU-0030: recursos.
  - HU-0031: programas.
  - HU-0032: KPI.
  - HU-0033: asignar actores.
  - HU-0034: clientes.
  - HU-0035: estructura del programa.
  - HU-0036: roles.
  - HU-0037: gestionar permisos.
  - HU-0038: supervisión.
  - HU-0039: eliminar proyectos.
- **Escenarios con buen contenido** (sobre todo los del Supervisor y el Director):
  - HU-0028, HU-0030, HU-0034, HU-0035 y HU-0036: si el cambio es **masivo** (muchos proyectos, clientes o roles), el sistema **muestra una alerta de impacto y pide confirmación**.
  - HU-0039: eliminar en masa exige **doble confirmación**, y un proyecto "bloqueado por restricciones administrativas" no se puede eliminar.
  - HU-0037: al **rechazar** una solicitud, se avisa al solicitante.
  - HU-0033 escenario 3: **asignación automática** de usuarios según la carga de tareas, con revisión antes de aplicarla.
  - HU-0033 escenario 2: no se puede asignar a usuarios no disponibles.
  - HU-0038: **panel de supervisión** con el historial de actividad por usuario, gráficos y métricas de uso.
  - HU-0028: al cambiar prioridades se **notifica automáticamente** a los trabajadores afectados.
  - HU-0011: rechazo de **formatos de archivo no compatibles**.
  - HU-0015 escenario 3: rechazo de **caracteres inválidos** o datos incompletos.
  - HU-0016 escenario 3 (implícito): el sistema **no debe modificar otros campos sin autorización**.
  - HU-0019 escenario 3 (implícito): una petición **no se debe duplicar** ni ir a quien no corresponde.
  - HU-0040 escenario 3: poder **editar un reporte ya enviado** para corregirlo.
  - HU-0012, HU-0017, HU-0020, HU-0021, HU-0023 y HU-0024 escenario 3: el sistema "**mezcla información de otros proyectos**" o muestra tareas ajenas.
  - HU-001, HU-002, HU-004 y HU-006 escenario 3: mensajes de **no disponibilidad**, como "la plataforma no está en uso, comuníquese con el administrador", "la página no se encuentra disponible", "sección en mantenimiento" o "ahora no disponible, intente más tarde".
  - HU-004 escenario 2: si el porcentaje cambió, avisar que "la información presentada es incorrecta" (frescura de los datos).

### 6.2 Calidad, errores e inconsistencias
- **Todos los títulos de criterio dicen "Estar ubicado en la sede principal" o "No estar ubicado en la sede principal".** No tiene relación con ninguna historia: es basura de la plantilla.
- **La HU-009 (solicitar cambios) tiene escenarios de otro proyecto escolar:** "recuadro VERDE denominado ENTREGA, junto al detalle de la actividad, materia y profesor… adjunte archivo en formato PDF… el estudiante ya realizó una entrega previa".
- **Muchos escenarios 2 y 3 describen *bugs* como si fueran comportamiento esperado.** Por ejemplo: "el sistema mezcla la información", "el sistema envía las asignaciones a trabajadores equivocados" o "el sistema muestra un PDF vacío". Un criterio de aceptación dice lo que el sistema **debe** hacer, no cómo falla.
- **Hay escenarios contradictorios o repetidos.** En HU-003 el escenario 2 ("no hay proyectos") espera lo mismo que el 1. HU-001 escenario 1 se titula "Lista vacía" pero espera "mostrar todos".
- **Los IDs están mal:** HU-0013 aparece dos veces, la numeración mezcla HU-001 y HU-0010, y HU-0040 duplica HU-0015.
- **Las funcionalidades son el texto del RF copiado,** con la autenticación metida en la historia ("mediante su correo e identificación"). La razón ("para qué") muchas veces repite el "qué".
- **Contradicen el modelo nuevo:** en HU-007 el cliente asigna tareas.

### 6.3 Qué se rescata y cómo se mejora
| Del documento | Destino | Mejora |
|---|---|---|
| Alerta de impacto y confirmación en cambios masivos o destructivos (HU-0028, 0030, 0034, 0035, 0036, 0039) | **02-requisitos, RNF de usabilidad** | "Toda acción destructiva o irreversible (cancelar un proyecto, desactivar un usuario, rechazar una solicitud) pide confirmación explícita y muestra sus consecuencias". Agregar ese escenario a HU-4.6, HU-1.6 y HU-3.6. |
| "Bloqueado por restricciones" (HU-0039) | HU-4.6 | Ya existe "Cierre con pendientes". Agregar: "no se puede cancelar un proyecto con entregables en revisión del cliente sin una justificación". |
| Aviso al solicitante cuando se rechaza (HU-0037) | HU-3.6 y HU-9.1 | Verificar que el rechazo envíe correo con la justificación. La visión dice "cerrada con justificación". |
| Asignación sugerida por carga (HU-0033) | HU-4.3 y HU-5.1 | HU-4.3 ya muestra la carga. Mejora Could: **sugerir** el trabajador con menos tareas abiertas al asignar una tarea. |
| No asignar a usuarios no disponibles (HU-0033) | HU-5.1 | Ya existe "Asignar solo a miembros del equipo". Agregar "ni a usuarios desactivados". |
| Panel de actividad por usuario (HU-0038) | HU-7.2 o una HU-7.3 nueva | Agregar a la línea de tiempo un **filtro por usuario**, o una vista "Actividad de un usuario" para el Director (Could). |
| Notificar a los trabajadores afectados por un cambio (HU-0028) | E9 | Notificar cuando cambian la fecha límite o la asignación de una tarea. Hoy HU-5.1 solo avisa al crearla. |
| Formatos de archivo no permitidos (HU-0011) y caracteres inválidos (HU-0015) | HU-6.1 (ya tiene .exe y el tamaño) y 02-requisitos (validación) | RNF: "toda entrada se valida en el servidor (Bean Validation) y en el cliente. Los archivos se validan por tipo MIME real y por tamaño, no solo por la extensión". |
| "No mezclar información de otros proyectos" (6 historias) | **02-requisitos, RNF de seguridad (autorización a nivel de objeto)** | Reformulado como RNF verificable: "un usuario solo puede leer o modificar los recursos de los proyectos o empresas a los que tiene acceso. Cada endpoint tiene un test que prueba el acceso cruzado (IDOR) y espera 403 o 404". |
| Mensajes de no disponibilidad (HU-001, 002, 004, 006) | **02-requisitos, RNF de disponibilidad y usabilidad**, y ADR 0004 | El arranque en frío de Render (30 a 60 s) hace que esto sea real. RNF: "si la API no responde, el frontend muestra un estado de carga o reintento y un mensaje comprensible, nunca una pantalla en blanco ni un *stack trace*". |
| Frescura del avance (HU-004 escenario 2) | HU-5.4 | Como el avance se calcula (no se digita), el problema desaparece. Se puede documentar como justificación. |
| HU-008 (historial con fecha, qué cambió y "debido a qué") | HU-7.1 | Agregar un **motivo o comentario opcional** en los cambios de estado relevantes (pausar, cancelar o rechazar). Hoy HU-7.1 guarda el valor anterior y el nuevo, pero no el motivo. |
| HU-0040 escenario 3 (corregir un reporte enviado) | E5 y E6 | En el modelo nuevo una nueva versión del entregable reemplaza la corrección. No hace falta nada más. |
| HU-0016 escenario 3 (no modificar campos sin autorización) | HU-1.7 y 02-requisitos | RNF anti *mass assignment*: los DTO de entrada solo exponen los campos editables. Por ejemplo, un usuario no puede cambiar su propio rol desde "Editar mi perfil". |
| Estructura de 3 escenarios (feliz, validación, borde) | Formato del backlog | El backlog nuevo ya usa Gherkin. Se rescata la **disciplina de cubrir siempre** el camino feliz, la validación y el permiso o borde. |

---

## 7. `TRIMESTRE 3/Base De Datos/*.txt`

### 7.1 Qué contienen
- **Roles y Permisos.txt:** `CREATE ROLE` y `GRANT` de SQL Server (esquema `dbo`).
  - **Cliente:** SELECT sobre proyecto, pago, documento y usuario.
  - **Trabajador:** SELECT y UPDATE sobre proyecto, tarea, recurso, documento y zonaTrabajo.
  - **Supervisor:** SELECT, UPDATE e INSERT sobre proyecto, pago, documento, usuario, tarea, cliente, recurso, trabajador, version y zonaTrabajo.
  - **Director:** SELECT, UPDATE, INSERT y DELETE sobre todo, incluidas director, supervisor y programa. La línea de recurso está **repetida**.
- **FUNCIONES - IGOR.txt:**
  - Procedimiento `VerPagosCliente(@id_cliente)`: une Pago con Proyecto y ordena por fecha estimada.
  - Función `proyectosUsuario()`: `SELECT * FROM proyecto JOIN usuario ON T1.nombreProyecto = idUsuario`.
- **Mockups.txt:** no son mockups, son **datos de prueba en SQL**.
  - 4 inserts en `dbo.Version`, con estados "en revisión" y "revisado".
  - 2 "peticiones" insertadas en `dbo.documento`, con estados "revisado" y "en revisión". Ejemplos: "Requiero una actualización del proyecto" y "Solicito una autorización para realizar cambio de proyecto".
  - Un SELECT "por serial" de Proyectos con `INNER JOIN Pago`.

### 7.2 Calidad, errores e inconsistencias
- **Seguridad:**
  - El rol Cliente puede leer **toda** la tabla `usuario`, incluida la columna de contraseña, y todos los proyectos y pagos de **todos los clientes**. No hay seguridad a nivel de fila ni vistas filtradas.
  - El Trabajador puede hacer UPDATE en cualquier proyecto.
  - El Supervisor puede crear usuarios (INSERT en usuario) y pagos.
  - Mezcla **roles de base de datos** con **roles de aplicación**. En una web, la aplicación se conecta con un único usuario técnico y la autorización se hace en la capa de servicio.
- **`proyectosUsuario` no compila ni tiene sentido:** escribe `RETURNS` dos veces ("AS RETURNS"), compara el nombre del proyecto con el id del usuario y usa `SELECT *` con nombres de columna ambiguos.
- **Mockups.txt usa mal la tabla documento.** En `nombreDocumento` va el nombre de una persona y en `tipoDocumento` el "CC", es decir, se confunde el documento del proyecto con el documento de identidad. El SELECT "por serial" **no tiene WHERE**, los nombres de las tablas son inconsistentes (`Proyectos` y `proyecto`) y `idProyecto` es ambiguo.
- **Tecnología:** todo el material es SQL Server, mientras la implementación real fue MongoDB, y en el nuevo se usará PostgreSQL (ADR 0003).

### 7.3 Qué se rescata y cómo se mejora
- **La intención de mínimo privilegio** (solo el Director borra; el Cliente solo lee) se rescata como **matriz de autorización** de la aplicación en **02-requisitos**: rol × acción × **alcance**, donde el alcance puede ser "propio", "de su empresa", "de proyectos asignados" o "todos". Un ejemplo, ya traducido al modelo nuevo:

| Recurso | Cliente | Trabajador | Supervisor | Director |
|---|---|---|---|---|
| Solicitud | Crear y leer las de su empresa; comentar | — | Leer todas, evaluar y comentar | Leer todas, aprobar y rechazar |
| Proyecto | Leer los de su empresa (hitos, % y entregables publicados) | Leer los asignados | Crear el plan, cambiar el estado de los suyos | Leer todos |
| Tarea | — (no visible) | Leer y actualizar el estado de las propias | CRUD en sus proyectos | Leer |
| Entregable | Leer los publicados; aprobar o pedir cambios | Subir en sus proyectos | Revisar y publicar | Leer |
| Usuarios y clientes | Editar el propio perfil | Editar el propio perfil | Leer clientes | CRUD, invitar y desactivar |
| Historial | Eventos visibles para el cliente | — | Leer el de sus proyectos | Leer todo |

  Esta matriz debe tener **tests de autorización por endpoint** (encaja con el gate de seguridad A y con los hotspots del ADR 0005).
- **Usuario técnico de la BD con mínimo privilegio** (RNF de 04-arquitectura): la aplicación se conecta a Neon con un usuario que no es propietario del esquema, y Flyway usa otro usuario con permisos DDL.
- **El estado "en revisión / revisado"** de versiones y peticiones confirma la idea de revisión que el nuevo formaliza en E6.
- **Los textos de ejemplo de peticiones** ("Requiero una actualización del proyecto", "Solicito autorización para un cambio") sirven para el **script de datos de ejemplo** (T-10.2).
- **`VerPagosCliente`** queda fuera del MVP (facturación). Lo de las vistas y la lógica en procedimientos almacenados **no se traslada**: con JPA y SQL normal para los KPI, la lógica queda en Java y es testeable.

---

## 8. `TRIMESTRE 4/PROYECTO/Acta_Constitucion_IGOR.docx`

### 8.1 Qué contiene
- **Identificación:**
  - Proyecto IGOR, de tipo "Desarrollo Web Empresarial".
  - Cliente: "PYMES que ejecutan proyectos con recursos limitados". Responsable del cliente: "[TechNova]", un marcador sin completar.
  - Ejecutante: el jefe de proyecto.
  - Fechas: julio a septiembre de 2025. Código: IGOR-001.
- **Objetivo:** que las empresas controlen los **recursos humanos, temporales y espaciales** de sus proyectos y tomen decisiones con herramientas visuales, reportes y una **interfaz intuitiva**.
- **Justificación:** problemas para planificar espacios, tiempos y equipos, y la necesidad de centralizarlos.
- **Requerimientos principales:**
  - **Plataforma web responsiva y segura.**
  - Gestión de proyectos y tareas.
  - Control de asignación de **espacios** y recursos.
  - KPI y reportes.
  - **Gestión de roles y permisos.**
  - **Integración con calendarios y herramientas externas.**
- **Alcance:**
  - **Incluye:** diseño e implementación, **base de datos en SQL Server**, interfaz responsiva, módulo de reportes y KPI y **seguridad por roles**.
  - **No incluye:** hosting en producción, **traducción a otros idiomas** y mantenimiento posterior.
- **Roles:** jefe de proyecto (dirección general y desarrollo), QA (pruebas y validación) y documentación (tres personas con nombre).
- **Equipo de trabajo:** 2 desarrolladores full-stack, 1 analista funcional, 3 responsables de QA y 2 coordinadores del cliente.
- **Recursos materiales:** PC, **VSCode, MongoDB** y navegador, licencias y documentación.
- **Plazos:**
  - Inicio: 01/07/2025.
  - Análisis y mockups: 15/07.
  - Backend y frontend: del 16/07 al 15/08.
  - Integración y pruebas: del 16/08 al 05/09.
  - Entrega: 10/09/2025.
- **Presupuesto:** $0 COP en todas las partidas.
- **Riesgos:** falta de disponibilidad del cliente, cambios frecuentes de requisitos, limitaciones técnicas del entorno y retrasos por la carga académica.
- **Criterios de éxito y cierre:** todos los módulos funcionando, **navegabilidad sin errores críticos** y entrega de los documentos.
- **Firmas:** en blanco.

### 8.2 Calidad, errores e inconsistencias
- **Se contradice en la base de datos:** el alcance dice SQL Server y los recursos dicen MongoDB.
- **El equipo no cuadra:** las 8 personas de "Equipo de trabajo" no coinciden con los 3 roles nombrados.
- **El cliente es un marcador ([TechNova]).** El "cliente" PYME es un segmento, no una organización que firme.
- **El objetivo de recursos espaciales** ("asignación de espacios") no aparece en ningún RF ni CU. La "zona de trabajo" del diccionario es lo más cercano.
- **Riesgos sin probabilidad, impacto ni mitigación.** Los criterios de éxito no son medibles ("sin errores críticos" no define qué es crítico).
- **El presupuesto de $0** no tiene en cuenta el costo de las horas de trabajo.

### 8.3 Qué se rescata y cómo se mejora
| Del acta | Destino | Mejora |
|---|---|---|
| "Plataforma web responsiva" | **02-requisitos, RNF de usabilidad y portabilidad** | "La aplicación se puede usar desde 360 px de ancho (móvil) hasta escritorio. El portal del cliente se prueba en móvil". Es importante porque la app móvil está fuera del MVP. |
| "Segura" y "seguridad por roles" | 02-requisitos (RNF de seguridad) y la matriz de la sección 7 | Concretar: hash de contraseñas, bloqueo por intentos (HU-1.3 ya lo tiene), expiración de la sesión, CSRF, HTTPS y autorización por objeto. |
| "Interfaz intuitiva" y "herramientas visuales" | 02-requisitos (usabilidad) | Hacerlo verificable: "cada rol completa su flujo principal sin capacitación en una prueba con 3 usuarios", o accesibilidad WCAG 2.1 AA básica (contraste, teclado, etiquetas). |
| "Navegabilidad sin errores críticos" | 05-calidad | Concretar: cero defectos bloqueantes abiertos al cerrar un sprint, y pruebas E2E de los flujos principales. |
| No incluye "traducción a otros idiomas" | 01-vision (fuera del MVP) | Agregarlo a la lista "Fuera del MVP": solo español. Los textos de la interfaz deben quedar centralizados por si se traducen después. |
| No incluye "hosting en producción" | — | **Cambió:** ahora sí hay despliegue (ADR 0004, T-10.5). Vale la pena anotarlo como diferencia con el original. |
| "Integración con calendarios y herramientas externas" | 01-vision (fuera del MVP) | Ya está fuera del MVP ("Integración con Gmail o calendarios"). Se mantiene así. |
| Riesgos | **01-vision (nueva sección "Riesgos")** | Reescribirlos para el contexto actual, cada uno con su mitigación (ver abajo). |
| Criterios de éxito | 01-vision §6 | La visión nueva ya tiene indicadores del producto. Faltan los **criterios de éxito del proyecto** (por ejemplo, "MVP desplegado con E1 a E6 Must cumplidas y el Quality Gate en verde"). |
| Formato de acta (código, plazos por hito, roles) | 01-vision o docs/README | Opcional: una tabla de hitos del proyecto nuevo (Sprint 0 con E10, luego E1 y E2…). |

**Riesgos propuestos para el IGOR nuevo** (derivados del acta, con mitigación):
- **Disponibilidad del único desarrollador (antes, "carga académica").** Mitigación: sprints cortos y backlog priorizado con Must, Should y Could.
- **Cambios de alcance (antes, "cambios frecuentes de requisitos").** Mitigación: visión v0.2 congelada para el MVP y decisiones registradas en ADR.
- **Limitaciones de los planes gratuitos (antes, "limitaciones técnicas del entorno"):** arranque en frío de Render y límites de almacenamiento y cómputo de Neon. Mitigación: ADR 0004, estado de "cargando" y límite de tamaño de archivos.
- **Curva de aprendizaje de React (riesgo nuevo).** Mitigación: `docs/aprendizaje/`.
- **El Quality Gate exigente frena el avance (riesgo nuevo).** Mitigación: tests desde el inicio y componentes compartidos.

---

## 9. `TRIMESTRE 3/SUSTENTACION/Copia de Sustentación Trimestre 3.pptx`

### 9.1 Qué contiene (30 diapositivas, sin notas del orador)
1. Portada: IGOR, "Implementación de Gestión Orientada a Recursos".
2. Integrantes: GAES N.º 3, tres aprendices.
3. Planteamiento del problema: TechNova, igual que en BASE PROYECTO.
4. **Justificación:** "mejorar la gestión de proyectos de software para optimizar recursos, **reducir riesgos y adaptarse a cambios dinámicos**… garantizar la **calidad del producto**, fomentar la colaboración, aumentar la competitividad y cumplir las expectativas del cliente". Este texto no aparece en los otros documentos.
5. y 6. Objetivo general y objetivos específicos, iguales a BASE PROYECTO.
7. a 10. Arquitectura, con enlaces a Drive:
   - **Diagrama de componentes:**
     - **Capa superior:** Login → componente Autenticar, y los componentes de interfaz por rol (Clientes, Trabajador, Supervisor y Director) conectados a Recursos, Reportes, Proyectos y Registro Usuario.
     - **Capa media:** un concentrador "CRUD" con interfaces GET y SET y los componentes ConsultarRecursos, ConsultarPagos, ConsultarProyecto, ValidarDocumentos, ValidarRegistro, GestionarRecursos, ReportarEvidencia, ModificarDocumento, GestionarProgramas, GestionarPago, GestionarRoles y GestionarProyectos.
     - **Capa inferior:** los componentes de entidad Usuario, Cliente, Proyecto, Programa, Director, Documento, Supervisor, Pago, Trabajador, Tarea, Recurso, Version, ZonaTrabajo y **JDBC**.
     - **Pestañas de color bajo cada componente:** indican qué roles lo usan (verde Cliente, azul Trabajador, rojo Supervisor, amarillo Director). Por ejemplo, GestionarRoles solo es del Supervisor y el Director; GestionarRecursos, GestionarProgramas, GestionarProyectos y ModificarDocumento son del Trabajador, el Supervisor y el Director; ConsultarPagos, ConsultarProyecto, ValidarDocumentos, ReportarEvidencia y GestionarPago son de los cuatro roles.
   - **Diagrama de paquetes:** Proyecto; un paquete sin nombre ("Text") con Pago, Programa y Version; Usuario → Actores (Trabajador, Director, Supervisor y Cliente); Documentos; ZonaTrabajo → {Recurso, Tarea}; una BD con dependencias "Acces" e "Import".
   - **Diagrama de despliegue:** nodo servidor de BD con el artefacto "**MySqlServerManagament**"; servidor web con "Sitio web"; navegador con "HTML5"; y nodo "Usuario" con dos subnodos, **ambos con el nombre "UsuarioClienteMovil"**, que contienen Buscador e Interfaz, y Buscador e InterfazMovil.
11. y 12. **Modelo relacional** (diagrama de SQL Server Management Studio, imagen de baja resolución). Tablas:
    - Usuario (id, correo, documentoIdentidad, nombreCompleto, tipoDocumento, contraseña, fecha…).
    - Cliente (id, id_usuario); Trabajador (id, especialidad, id_usuario); Supervisor (id, id_usuario); Director (id, id_usuario).
    - Proyecto (id, nombre, fechaInicio, fechaFin, estado, prioridad, id_programa, id_cliente).
    - Tarea (id, descripcion, fechaAsignacion, fechaEntrega, estado, evidencias, id_proyecto).
    - Documento (id, tipo, fechaCreacion, estado, propietario, contenidoDocumento, id_tarea…).
    - Pago (id, monto, nombre, fechaEstimada, fechaPago, estado, id_proyecto).
    - Recurso (id, nombre, codigo, estado, tipo); ProyectoRecurso y TareaRecurso (con cantidad).
    - Programa (id, nombre, descripcion, prioridad, fechaImplementacion); Version; ProyectoVersion.
    - ZonaDeTrabajo y TrabajadorZona.
13. y 14. Consultas multitabla y roles y permisos: **solo el texto "Insertar imagen…" o "Insertar tabla…"**, sin contenido.
15. a 26. Diccionario de datos, igual al xlsx, fechado el **12 de abril de 2025** (Versiones y Estado siguen con fecha del 7 de diciembre de 2024).
27. Procedimientos almacenados: "Insertar imagen…", sin contenido.
28. y 29. Diseño web e interfaz de inicio: "Insertar imagen…", sin contenido.
30. "Gracias". Las demás imágenes del archivo son el logo y el fondo de la plantilla del SENA.

### 9.2 Calidad, errores e inconsistencias
- **Faltan 5 diapositivas** (13, 14, 27, 28 y 29): son plantillas sin llenar.
- **El diagrama de componentes mezcla niveles.** Pone casos de uso (GestionarX) y entidades como componentes, y JDBC como si fuera una entidad. El concentrador CRUD con GET y SET no es una interfaz real, las interfaces no tienen nombre y las conexiones forman una red sin sentido arquitectónico.
- **El diagrama de despliegue:**
  - Dice "MySqlServerManagament", que mezcla MySQL con SQL Server Management Studio y tiene un error de ortografía.
  - Los dos nodos de usuario se llaman igual ("UsuarioClienteMovil").
  - No indica protocolos (HTTP o HTTPS), puertos ni servidor de aplicaciones.
  - Supone clientes móviles.
- **El diagrama de paquetes** tiene un paquete sin nombre ("Text") y usa "Acces" en lugar de «access».
- **El modelo relacional** es mejor que el diccionario (tiene tablas puente reales), pero **no coincide** con él. Además, usar **tablas separadas Cliente, Trabajador, Supervisor y Director** con un id_usuario solo para representar el rol es innecesario: el rol es un atributo, y Cliente se relaciona con la empresa.

### 9.3 Qué se rescata y cómo se mejora
- **Justificación (diapositiva 4):** "reducir riesgos, adaptarse a cambios, calidad del producto, cumplir las expectativas del cliente". Puede enriquecer 01-vision §1 o §2. En particular, "**reducir riesgos**" encaja con HU-8.2 (proyectos en riesgo).
- **Pestañas de rol del diagrama de componentes:** son una matriz de permisos implícita y confirman que **el cliente veía pagos y validaba documentos**. En el nuevo modelo, el cliente valida los entregables (HU-6.3) y los pagos quedan fuera del MVP.
- **Modelo relacional:** se rescatan las **tablas puente con cantidad** (ProyectoRecurso y TareaRecurso) si se incluyen recursos, y `evidencias` en Tarea (ver "Ideas que faltan", punto 4). Se descartan las tablas por rol: en el modelo nuevo va `usuario.rol` (enum) y `contacto_cliente` o `usuario.empresa_cliente_id`.
- **Despliegue:** el nuevo (Vercel → Render → Neon, ADR 0004) reemplaza al viejo. Para 04-arquitectura conviene un diagrama de despliegue **correcto**: navegador → HTTPS → Vercel (SPA, reescribe `/api/*`) → Render (Spring Boot en Docker) → Neon (PostgreSQL, TLS) + servicio SMTP para correos. La idea de "usuario móvil" pasa a ser el RNF de diseño responsivo.
- **Lección para 04-arquitectura:** un diagrama de componentes debe mostrar **módulos** (Acceso, Clientes, Solicitudes, Proyectos, Tareas, Entregables, Historial, Reportes, Notificaciones) con sus **interfaces con nombre** (por ejemplo, `ProyectoService` usado por Reportes), no casos de uso ni entidades sueltas.

---

## 10. `CU/Historias de Usuario IGOR.xlsx` (archivo raíz), comparado con el del T3

### 10.1 Qué contiene
Usa la misma plantilla. Son **18 historias** con 3 escenarios cada una, y están **más cerca de lo que se implementó** (peticiones, KPI, PDF, cronograma, historial):
- **Cliente:**
  - HU-01: registrar una petición por proyecto. Escenarios: registrada, datos incompletos y **duplicada**.
  - HU-02: consultar el estado de la solicitud, incluido un ID inexistente.
  - HU-03: gestionar la documentación, incluido el caso **sin permisos**.
- **Trabajador:**
  - HU-04: gestionar las peticiones registradas.
  - HU-05: **registrar KPI** a mano.
  - HU-06: generar un PDF de análisis.
  - HU-07: cronograma de cargas.
- **Supervisor:**
  - HU-08: gestionar proyectos.
  - HU-09: gestionar recursos.
  - HU-10: eliminar KPI.
  - HU-11: **historial de cambios por proyecto** ("auditar sistema").
  - HU-12: carga y descarga de documentos.
  - HU-17: reporte consolidado.
- **Director:**
  - HU-13: administrar proyectos.
  - HU-14: reportes generales.
  - HU-15: gestionar clientes.
  - HU-16: **pruebas de carga y estrés**. Escenarios: muchos usuarios inician sesión al tiempo; acciones con el límite de usuarios; usuarios simulados con datos erróneos no deben degradar el sistema.
  - HU-18: **cronograma general** de todos los proyectos.

### 10.2 Calidad, errores e inconsistencias (y comparación con el del T3)
- **Es más débil que el del T3 en detalle.** Las razones son de dos palabras ("Nueva información", "Depurar información") y no hay contexto.
- **Los resultados esperados también describen bugs:**
  - "El sistema muestra lista vacía cuando hay datos" (HU-04).
  - "Genera un PDF vacío" (HU-06).
  - "Muestra datos duplicados" (HU-08 y HU-09).
  - "Cancela la eliminación por error del sistema" (HU-10).
  - "Muestra cronograma desactualizado" (HU-18).
- **HU-08 "Gestionar proyectos"** tiene el escenario "KPIs duplicados", que no tiene que ver con la historia.
- **HU-16 es un requisito no funcional disfrazado de historia del Director.** Sus "resultados esperados" son "el sistema evidencia un retraso" y "un bloqueo", es decir, describen un fallo en vez de un umbral.
- **HU-05 y HU-10 tratan los KPI como datos que se digitan o borran a mano.** Es justo lo que la visión nueva corrige: los KPI se calculan.
- **Ventaja frente al T3:** refleja mejor el producto que se construyó (peticiones, historial, PDF, documentos y permisos). El T3 es más extenso pero sigue el modelo viejo de "recursos, programas y zonas".

### 10.3 Qué se rescata y cómo se mejora
| Del documento | Destino |
|---|---|
| HU-01 (petición, incompleta o duplicada) | HU-3.1. **Ya está**, y mejor ("Posible duplicado" pregunta en vez de bloquear). |
| HU-02 (estado de la solicitud, ID inexistente) | HU-3.2. Agregar el escenario "ID de otra empresa o inexistente: 404, sin revelar que existe". |
| HU-03 (documentación sin permisos) | HU-6.4 y el RNF de autorización. |
| HU-06 y HU-17 (PDF y reporte consolidado, también sin datos) | HU-8.3 y HU-8.1. HU-8.1 ya trata el caso "Sin datos en este periodo". Agregar a HU-8.3 qué pasa si el proyecto no tiene hitos (un PDF con aviso, no vacío). |
| HU-11 (historial por proyecto) | HU-7.2. Ya está. |
| HU-14 (reportes generales del Director) | HU-8.1. Ya está. Opcional: exportar el **panel** del Director a PDF; hoy HU-8.3 solo exporta el reporte de proyecto. |
| HU-16 (carga y estrés) | **02-requisitos, RNF de rendimiento**, y una tarea técnica nueva en E10 (ver "Ideas que faltan", punto 9). |
| HU-18 (cronograma general) | **Falta**: una vista de portafolio o calendario de hitos de todos los proyectos para el Director o el Supervisor (ver "Ideas que faltan", punto 6). |
| HU-05 y HU-10 (KPI manuales) | Se descartan. Lo reemplazan los KPI calculados de E8. |

---

## Requisitos no funcionales encontrados

> El material viejo no tiene ninguna sección de RNF. Esta lista reúne todo lo que tiene carácter no funcional, de forma casi literal y con su fuente. Al lado va la **propuesta medible** para `02-requisitos`.

| # | Categoría | Texto original (casi literal) | Fuente | Propuesta para el IGOR nuevo |
|---|---|---|---|---|
| 1 | Usabilidad y portabilidad | "Plataforma web **responsiva**", "Interfaz de usuario responsiva" | Acta §4 y §5 | La interfaz se puede usar desde 360 px de ancho hasta escritorio. El portal del cliente se prueba en móvil (Chrome Android y Safari iOS). |
| 2 | Portabilidad | Nodos "UsuarioClienteMovil" con InterfazMovil; navegador HTML5 | Sustentación, diapositiva 10 | Últimas 2 versiones de Chrome, Edge, Firefox y Safari. Sin app nativa (fuera del MVP). |
| 3 | Seguridad | Plataforma "**segura**"; "**Implementación de seguridad por roles**"; "Gestión de roles y permisos" | Acta §4 y §5 | Autorización por rol **y por alcance** (empresa o proyecto asignado), aplicada en el backend. Matriz en 02-requisitos y tests por endpoint. |
| 4 | Seguridad (aislamiento de datos) | "El sistema mezcla información de otros proyectos", "tareas que no corresponden a los proyectos asignados", "asignaciones a trabajadores equivocados" (escritos como fallos) | HU T3: 0012, 0017, 0020, 0021, 0023, 0024 | Ningún usuario puede leer ni modificar datos fuera de su alcance. Hay tests de acceso cruzado (IDOR) que esperan 403 o 404. |
| 5 | Seguridad (mínimo privilegio) | GRANT diferenciados: Cliente solo SELECT, Trabajador SELECT y UPDATE, Supervisor sin DELETE, Director con todo | Roles y Permisos.txt | Mínimo privilegio en la aplicación. El usuario de BD de la app no es propietario del esquema y Flyway usa otro usuario. **Se corrige el fallo**: el cliente no puede leer las tablas completas. |
| 6 | Seguridad (autenticación) | Precondición "Estar logeado" o "debe estar autenticado"; registro con "confirmación de activación de usuario" | CU extendidos (todos); xlsx Registro | Todo endpoint, salvo login, activación y recuperación, exige sesión. Activación por invitación con enlace de 72 h (HU-1.1 y 1.2). |
| 7 | Seguridad (credenciales) | `contraseñaUsuario VARCHAR(255)` (sin hash) | Diccionario, Usuario | Contraseñas con hash adaptativo (BCrypt o Argon2). Nunca se registran en logs ni se devuelven en la API. Política de mínimo 10 caracteres (HU-1.2). |
| 8 | Seguridad (integridad de la entrada) | "Formatos no compatibles", "caracteres inválidos o incompleto", "modifica otros campos del perfil sin autorización" | HU T3: 0011, 0015, 0016 | Validación en el servidor (Bean Validation) y en el cliente. Archivos validados por tipo MIME real y tamaño máximo. DTO de entrada sin campos sensibles (anti *mass assignment*). |
| 9 | Fiabilidad (manejo de errores) | "E3: si hay un error al guardar los cambios, se notifica y **se ofrece intentar nuevamente**"; "E1: sin acceso, mensaje de error"; "E2: si el serial no existe, se notifica" | CU de Gestión de recursos | Errores con formato estándar (Problem Details, RFC 9457). Si falla el guardado, el formulario conserva lo digitado y ofrece reintentar. |
| 10 | Disponibilidad y usabilidad | "La plataforma en este momento no está en uso, comuníquese con el administrador", "La página no se encuentra disponible", "sección en mantenimiento", "intentarlo más tarde" | HU T3: 001, 002, 004, 006 | Si la API no responde (por ejemplo, en el arranque en frío de Render), el frontend muestra "cargando o reintentando" y luego un mensaje comprensible, nunca una pantalla en blanco ni un *stack trace*. Meta de disponibilidad "best effort" en el plan gratuito, documentada. |
| 11 | Rendimiento y escalabilidad | "Pruebas de carga y estrés": "iniciar sesión con muchos usuarios", "acciones con el límite de usuarios", "usuarios con datos erróneos no deben retrasar" | HU raíz, HU-16 | Ejemplo de meta: con 50 usuarios concurrentes, el p95 de las respuestas de lectura es menor de 500 ms y el de escritura menor de 1 s, en caliente y sin contar el arranque en frío. Los intentos de login fallidos no degradan el servicio (bloqueo de HU-1.3 y limitación de peticiones). Prueba con k6 o Gatling antes de entregar el MVP. |
| 12 | Usabilidad (prevención de errores) | "Alerta indicando que se van a modificar muchos factores… solicita confirmación"; "**doble confirmación**" para eliminación masiva | HU T3: 0028, 0030, 0031, 0034, 0035, 0036, 0039 | Toda acción destructiva o irreversible pide confirmación y explica su impacto. |
| 13 | Integridad de datos | "Solicitud duplicada", "datos duplicados", "duplica la petición" | HU raíz HU-01, 08, 09, 11; HU T3 0019 y 0027 | Restricciones UNIQUE en la BD (correo, NIT, códigos), detección de posibles duplicados (HU-3.1) y botones de envío idempotentes (deshabilitados mientras se envía). |
| 14 | Integridad y consistencia | "Porcentaje diferente al anterior… la información presentada es incorrecta"; "cronograma desactualizado"; "fechas no coinciden" | HU T3 004 y 008; HU raíz 18 | Los valores derivados (avance y KPI) se calculan, no se guardan a mano (HU-5.4, E8). Las fechas se guardan en UTC y se muestran en America/Bogotá. |
| 15 | Auditabilidad | "Se registra un historial de cambios en la gestión de recursos"; historial con "fecha, qué cambio y debido a qué" | CU de recursos; HU T3 008; HU raíz 11 | Auditoría automática e inmutable (HU-7.1), con el **motivo** en los cambios de estado relevantes. |
| 16 | Usabilidad | "Interfaz **intuitiva**", "herramientas visuales" | Acta §2 | WCAG 2.1 AA básico (contraste, teclado y etiquetas). Cada rol completa su flujo principal sin capacitación. |
| 17 | Calidad | "Navegabilidad **sin errores críticos**" | Acta §12 | Cero defectos bloqueantes abiertos al cerrar un sprint. Pruebas E2E de los flujos principales y Quality Gate (ADR 0005). |
| 18 | Internacionalización (restricción) | "No incluye: traducción a otros idiomas" | Acta §5 | Solo español en el MVP, con textos de la interfaz centralizados. |
| 19 | Operación (restricción) | "No incluye hosting en producción ni mantenimiento posterior"; presupuesto de $0 | Acta §5 y §10 | **Cambia**: ahora sí hay despliegue gratuito (Render, Neon y Vercel). El costo cero sigue siendo una restricción (visión §7). |
| 20 | Arquitectura | Patrón de capas (presentación, negocio y datos) y cliente/servidor | Patrones.docx | API REST y SPA (ADR 0001), con módulos de negocio y capas dentro de cada módulo. |
| 21 | Arquitectura (desacoplamiento) | "Bus de eventos… usado en servicios de notificaciones" | Patrones.docx | Eventos de dominio de Spring para el historial y las notificaciones. |
| 22 | Interoperabilidad (fuera del MVP) | "Integración con calendarios y herramientas externas" | Acta §4 | Se mantiene fuera del MVP. Si llega, empezar con exportar hitos en iCal. |
| 23 | Tiempo real (fuera del MVP) | "Establecer relaciones en tiempo real con los clientes"; "estadísticas en tiempo real" | BASE PROYECTO; HU T3 0032 | Notificaciones en la app (HU-9.2) que se actualizan al navegar o con *polling*. El chat y los WebSockets quedan fuera del MVP. |

---

## Ideas que faltan en el backlog nuevo

1. **Recursos del proyecto (inconsistencia entre la visión y el backlog).** La visión §5 promete "**Equipo y recursos** asignados al proyecto", pero ninguna HU trata recursos que no sean personas. El material viejo los modelaba como nombre, código, tipo, estado (disponible o no) y cantidad, con relación N:M al proyecto y a la tarea. **Propuesta:** decidirlo explícitamente.
   - Opción a: HU-4.7 "Asignar recursos al proyecto" (licencias, ambientes, equipos), Could.
   - Opción b: cambiar la visión para que diga solo "Equipo asignado".
2. **Solicitud de cambio sobre un proyecto en curso** (RF09, CU de Gestión de Proyectos con buzón, HU-009). Hoy el cliente solo puede crear solicitudes nuevas (E3) o pedir cambios a un entregable (HU-6.3). Falta el caso "quiero agregar o modificar algo del proyecto". **Propuesta:** HU-3.8 "Solicitud de cambio vinculada a un proyecto", con el mismo flujo de evaluación del Supervisor y aprobación del Director. Al aprobarse, se crea un hito o tareas nuevas en ese proyecto, o se cambian las fechas. Should.
3. **Prioridad o urgencia** (RF07, RF29, `prioridadProyecto`, HU-0028). La solicitud tiene tipo y fecha deseada, pero no prioridad, y la bandeja (HU-3.3) ordena por antigüedad. **Propuesta:** el cliente indica la urgencia, el Supervisor fija la prioridad, la bandeja ordena por prioridad y luego por antigüedad, y la prioridad pasa al proyecto creado.
4. **Evidencia y comentarios en las tareas** (RF11, RF18, `Tarea.evidencias` del modelo relacional, HU-0017). HU-5.3 solo cambia el estado. **Propuesta:** al pasar a "En revisión", el trabajador puede dejar un comentario y un adjunto o enlace (por ejemplo, el PR o una captura). Should.
5. **Motivo en los cambios de estado** (HU-008: "qué cambio y debido a qué"). **Propuesta:** un campo `motivo`, obligatorio al pausar, cancelar o rechazar y opcional en los demás casos, que se guarda en el historial (HU-7.1) y se muestra en la línea de tiempo (HU-7.2).
6. **Vista de cronograma o portafolio** (HU-18 raíz "cronograma general", HU-07 "cronograma", RF06 "compartir calendario"). **Propuesta:** HU-4.8 "Calendario de hitos" para el Director y el Supervisor, con todos los proyectos o un filtro por responsable y los atrasos marcados. Could. Más adelante, exportar a iCal.
7. **Confirmación en acciones destructivas y masivas** (7 historias del T3). Agregar escenarios de confirmación en HU-1.6 (desactivar), HU-3.6 (rechazar) y HU-4.6 (cancelar), y el RNF transversal.
8. **Actividad por usuario para el Director** (HU-0038 "supervisar el sistema"). **Propuesta:** un filtro por usuario en el historial, o HU-7.3 "Actividad de un usuario". Could. Sirve para auditorías de seguridad.
9. **Prueba de rendimiento** (HU-16 raíz). **Propuesta:** T-10.7 "Prueba de carga básica" (k6) sobre login, listados y KPI contra un entorno de staging. Documentar los umbrales en 05-calidad.
10. **Matriz de autorización y tests de aislamiento** (Roles y Permisos.txt, HU T3 de "mezcla de información"). **Propuesta:** documentar la matriz en 02-requisitos y agregar a T-10.3 los criterios "denegar por defecto" y "tests de acceso cruzado por empresa y por proyecto".
11. **Notificar cambios en las asignaciones** (HU-0028). Hoy E9 avisa al crear una tarea o al asignar a alguien al proyecto. Falta avisar cuando cambian la fecha límite o el responsable de una tarea. Pequeño agregado a HU-5.1 o HU-9.1.
12. **Sugerencia de asignación por carga** (HU-0033 escenario 3). Mejora Could de HU-5.1: sugerir el trabajador del equipo con menos tareas abiertas.
13. **El contacto del cliente invita a sus colegas** (RF06 "el cliente selecciona con quién compartir"). Hoy solo el Director invita (HU-2.2). Could: un contacto "principal" puede invitar a otros de **su misma empresa**, y la cuenta queda con rol Cliente. Requiere evaluarlo contra la decisión de "nadie se crea permisos que no le corresponden"; el riesgo es bajo porque el rol queda fijo.
14. **Metas por KPI** (RF33). Could en HU-8.1: definir un objetivo por indicador (por ejemplo, 90 % a tiempo) y mostrar en verde o rojo si se cumple.
15. **Sección de riesgos y de criterios de éxito del proyecto en la visión** (Acta §11 y §12). La visión tiene indicadores del producto, pero no riesgos con mitigación ni criterios de "MVP terminado" (ver la sección 8.3).
16. **Datos de ejemplo con el caso TechNova** (BASE PROYECTO, Mockups.txt). Para T-10.2, usar a TechNova como agencia de demo, con empresas cliente ficticias y peticiones con textos realistas.
17. **Lo que se descarta a propósito**, para dejarlo escrito en la visión o en ADR:
    - Pagos y facturación: ya están fuera del MVP.
    - Zonas de trabajo y recursos espaciales.
    - "Programas" como entidad propia: se absorbe en recursos, si los hay.
    - Vacantes y postulantes (RF37).
    - Flujo de "pedir permisos al Director" (RF20, RF30, RF38).
    - KPI digitados a mano.
    - Roles como tablas separadas.
    - Procedimientos almacenados.
    - Hard delete de proyectos.
