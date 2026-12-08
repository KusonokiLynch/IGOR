---
id: LEGADO-MODELOS
tipo: legado
estado: aprobado
actualizado: 2026-12-04
resumen: "Análisis detallado de los 5 modelos de datos y los diagramas UML del original. Archivo largo: buscar por sección."
relacionados: [docs/legado/README.md, docs/03-dominio.md, docs/aprendizaje/arquitectura/01-relaciones-bd.md]
---

# Informe: rescate de diagramas UML y modelos de datos del IGOR original

> **Alcance:** `CU/TRIMESTRE 1/CASOS DE USO`, `CU/TRIMESTRE 1/DIAGRAMA DE CLASES`, `CU/TRIMESTRE 2/MODULO ENTIDAD RELACION SHEN`, `CU/TRIMESTRE 2/MODELO RELACIONAL`, `CU/TRIMESTRE 2/DIAGRAMAS DE ACTIVIDAD`, `CU/TRIMESTRE 2/DIAGRAMA DE SECUENCIAS` y, solo para cruzar datos, `CU/TRIMESTRE 2/DICCIONARIO DE DATOS`.
> **Método:** cada PNG se revisó a ojo. Los `.mdj` de StarUML se recorrieron con un script de PowerShell para sacar los nombres exactos de actores, casos de uso, clases, atributos, asociaciones, acciones y mensajes. El `.dia` se descomprimió (gzip → XML) y se analizó. El `.xlsx` se descomprimió y se leyeron `sharedStrings.xml` y `sheet1.xml`.
> **Referencia nueva:** `docs/01-vision.md`, `docs/historias/backlog.md` y `docs/decisiones/0003-postgresql.md`.

## 0. Inventario y duplicados

| Archivo | Estado |
|---|---|
| `CASOS DE USO/Copia de *.png` (6 archivos) | **Duplicados exactos** (verificado con `cmp`) de `Registro.png`, `Gestion de clientes.png`, `Documentacion.png`, `Gestion de proyectos.png`, `Gestion de recursos.png` y `Analisis y desarrollo.png`. Se omiten. |
| `DIAGRAMAS DE ACTIVIDAD/Copia de Tareas Cliente Gestion.png` | Duplicado exacto. Se omite. |
| `DIAGRAMA DE CLASES/Copia de Diagrama de Clases.mdj/.png` (v1) y `Copia de Diagrama de Clases (2.0).mdj` + `Copia de Diagrama de clases 2.0.png` (v2) | Distintos. Solo existen como "Copia de"; los originales no están. |
| `CASOS DE USO/Registro.mdj` | Tiene **dos** modelos: "Modulo Registro" y una copia de "Gestión De Modulo Clientes". |
| `CASOS DE USO/Gestion de recursos.mdj` | **No es un diagrama de casos de uso.** Es una versión del diagrama de **actividad** "Gestión de Recursos" (igual a la de TRIMESTRE 2). El PNG de casos de uso de Recursos no tiene un `.mdj` propio; solo quedan restos en `Documentacion.mdj` (subject "Gestion De Recursos", actor "Recursos", casos "ingreso identificacion", "ingreso sesion", "Ajustar prioridades" ×2 y "validar programa"). |
| Todos los `.mdj` | Tienen basura sin limpiar: `Actor1`, `Package1`, `UseCase1/2/3`, `Class1`, `Interface1`, `Action1/2`, `JoinNode1/2`, `MergeNode1`, `ForkNode1`, `Role1..17`, `Gate1` y relaciones duplicadas 2 a 5 veces. |

Los códigos `RF02…RF40` del diagrama de Gestión de proyectos indican que existía una lista de **al menos 40 requisitos funcionales**. Esa lista no está en mi alcance; conviene cruzarla con el informe del agente que revise los documentos.

---

## 1. Casos de uso (TRIMESTRE 1)

### 1.1 Módulo Registro (`Registro.png` / `Registro.mdj`, modelo "Model3")

**Qué contiene**
- Sistema: "Modulo Registro".
- Actor: **Cliente**, asociado a *Registro Usuario*.
- Casos de uso: *Registro Usuario*, *Ingresar Informacion*, *Restaurar Contraseña* y *Actualizar*. *Actualizar* está en el modelo pero no aparece en el PNG.
- Relaciones:
  - *Registro Usuario* «include» *Ingresar Informacion*. En el PNG la flecha llega a *Ingresar Informacion*, pero en el `.mdj` está guardada al revés: source = Ingresar Informacion, target = Registro Usuario.
  - *Restaurar Contraseña* «extend» *Registro Usuario*.

**Errores de modelado**
- El **registro público** del Cliente contradice la visión nueva: no hay registro abierto y las cuentas se crean por invitación (HU-1.1, HU-2.2).
- *Restaurar Contraseña* «extend» *Registro Usuario* está mal. Recuperar la contraseña es un objetivo independiente que nace en el login, no una variante opcional del registro.
- *Ingresar Informacion* es un **paso** de la interacción, no un caso de uso, y no aporta nada como «include».
- Solo aparece el Cliente. No hay caso para que el Director cree cuentas ni asigne roles.
- Falta *Iniciar sesión*, que es justo el caso que todos los demás diagramas "incluyen" como "validar credenciales".

**Qué se rescata y cómo se mejora**
- *Restaurar Contraseña* → **HU-1.5** (ya existe, con enlace de 30 min).
- *Registro Usuario* → se convierte en **HU-1.1 Crear cuenta (Director)** + **HU-1.2 Activar cuenta**.
- *Actualizar* → **HU-1.7 Editar mi perfil**.
- En el diagrama nuevo, *Iniciar sesión* va como precondición de todo, **no** como «include» repetido en cada caso.

### 1.2 Gestión de Módulo Clientes (`Gestion de clientes.png` / `Gestión de clientes.mdj`)

**Qué contiene**
- Actores y sus casos:
  - **Cliente** → *Solicitar cambios*, *Visualizar historial*.
  - **Supervisor** → *Acceder a Perfile de cliente*.
  - **Director** → *Gestionar Proyectos*.
- Relaciones del PNG:
  - *Solicitar cambios* «include» *Confirmar Credenciales* y «include» *Contactar a un spervisor*.
  - *Visualizar historial* «extend» *Solicitar cambios*.
  - *validar serial de proyecto* «extend» *Acceder a Perfile de cliente*.
  - *Acceder a Perfile de cliente* «include» *Validar Credenciales de cliente*.
  - *Gestionar Proyectos* «include» *validar serial de proyecto*.
- Relaciones que el `.mdj` tiene y el PNG no muestra:
  - *Solicitar cambios* «include» *Gestionar Proyectos* y «include» *validar serial*.
  - *Solicitar cambios* «extend» *Acceder a perfil*.
  - *Acceder a perfil* «include» **sí mismo**.
  - *validar serial* «include» *Gestionar Proyectos* y *Acceder a perfil*, con lo que quedan **includes circulares**.

**Errores de modelado**
- **Los includes circulares y los autoincludes** no son UML válido: un caso de uso no puede incluirse a sí mismo ni incluir a quien lo incluye.
- La dirección de «extend» está invertida o mal usada.
  - "Visualizar historial «extend» Solicitar cambios" dice que ver el historial es una variante opcional de pedir cambios. Lo lógico es lo contrario, o mejor ninguna relación.
  - "validar serial «extend» Acceder a perfil" usa un extend para una **validación obligatoria**. Una validación obligatoria sería un include, y en realidad ni siquiera debería ser un caso de uso.
- *Confirmar Credenciales* y *Validar Credenciales de cliente* son el mismo concepto con dos nombres, y ninguno es un objetivo del actor.
- **"Serial de proyecto" como mecanismo de seguridad.** El cliente teclea un serial para "acceder" a su proyecto. Ese es el control de acceso del sistema viejo y es inseguro: el serial se adivina o se comparte. En el sistema nuevo el acceso se decide por **pertenencia** (HU-3.2: aislamiento entre clientes).
- *Gestionar Proyectos* del Director dentro del módulo Clientes es un CRUD genérico y está fuera de lugar.
- Faltan los casos propios del módulo: registrar empresa cliente e invitar contactos.
- Errores de escritura: "Perfile", "spervisor".

**Qué se rescata y cómo se mejora**
- *Solicitar cambios* (Cliente) → dos cosas en el sistema nuevo:
  - **HU-3.1 Crear solicitud**, si es trabajo nuevo.
  - **HU-6.3 Pedir cambios a un entregable**, si es sobre algo ya entregado.
- *Visualizar historial* (Cliente) → **HU-7.2**, vista del cliente filtrada por eventos visibles.
- *Contactar a un supervisor* → **HU-3.7 Comentarios en la solicitud** + notificación (HU-9.x).
- *Acceder a perfil de cliente* (Supervisor) → **HU-2.3 Consultar clientes** (ficha).
- Se agregan los casos que faltan: **HU-2.1** registrar empresa y **HU-2.2** invitar contactos.

### 1.3 Módulo Documentación (`Documentacion.png` / `Documentacion.mdj`)

**Qué contiene**
- Actores y sus casos en el PNG:
  - **Trabajador** → *Actualizar Perfil*, *Documentar Tareas*.
  - **Director** → *Definir roles*.
  - **Cliente** → *Gestionar Documentos*.
- Relaciones del PNG:
  - *Ingreso Datos Usuario* «include» → *Actualizar Perfil*. La flecha está invertida: debería salir del caso base.
  - *Registro programa* «include» → *Documentar Tareas*. También invertida.
  - *Ingreso Datos Programa* «extend» *Documentar Tareas*.
  - *Ingreso Datos Programa* «include» *Gestionar Documentos*.
  - *Ingreso Datos Usuarios* «include» → *Definir roles*.
- Lo que el `.mdj` tiene además:
  - El Cliente asociado a *Solicitar Cambios* y *Visualizar Historial Cambios*.
  - El Trabajador asociado a *Acceder clientes*.
  - *Ingreso Serial Proyecto*, *Ingreso Serial Clientes* y *Gestionar Clientes* (del Director).
  - Includes mutuos A↔B en casi todas las parejas: Visualizar Historial ↔ Ingreso Serial, Gestionar Clientes ↔ Ingreso Serial Clientes, Actualizar Perfil ↔ Ingreso Datos Usuario, Definir roles ↔ Ingreso Datos Usuarios, Documentar Tareas ↔ Registro programa.
  - Una asociación de *Acceder clientes* consigo mismo.

**Errores de modelado**
- Las flechas «include» apuntan **del incluido al base**, al revés del estándar.
- **Includes mutuos** en el modelo. Eso es inválido.
- Casos que son pasos de formulario ("Ingreso Datos Usuario", "Ingreso Datos Programa", "Registro programa").
- "Ingreso Datos Usuario" e "Ingreso Datos Usuarios" son casi el mismo nombre para cosas distintas.
- *Actualizar Perfil* y *Definir roles* no son "documentación"; el módulo mezcla temas.
- *Gestionar Documentos* es un CRUD sin objetivo y no deja claro qué documentos ni de quién.
- No aparecen ni **versiones** ni **revisión/aprobación**, que son la esencia del módulo nuevo de Entregables.

**Qué se rescata y cómo se mejora**
- *Documentar Tareas* + *Gestionar Documentos* → módulo único **Entregables** (HU-6.1 a HU-6.4), con versiones y doble revisión. La visión ya lo decide: "Documentación y documentos (dos módulos que se cruzaban) → Entregables".
- *Definir roles* → **HU-1.1 / HU-1.6** (asignar y cambiar el rol).
- *Actualizar Perfil* → **HU-1.7**.

### 1.4 Gestión de Proyectos (`Gestion de proyectos.png` / `.mdj`)

Es el diagrama más rico. Sus casos llevan código RF.

**Qué contiene**

| Actor | Casos de uso | Relaciones |
|---|---|---|
| CLIENTE | RF02 Consultar proyectos | «include» Ingresar serial del proyecto |
| | RF03 Validar proyecto | «include» Consultar serial |
| | RF07 Asignar prioridades | «include» Contactar a un supervisor |
| TRABAJADOR | RF12 Revisar tareas | «include» Validar serial de proyecto (solo en el modelo); *Iniciar tarea* «extend» RF12 |
| | RF13 Consultar tareas | «include» Validar usuario trabajador (+ Validar serial en el modelo) |
| | RF19 Revisar objetivos | «include» Consultar prioridades (+ Validar serial en el modelo) |
| SUPERVISOR | RF21 Asignar tareas | «include» Analizar prioridades |
| | RF22 Revisar progreso | «include» Contactar con trabajadores (+ «include» RF28 en el modelo) |
| | RF28 Gestionar versiones | «include» Validar programa; *Consultar historial* «extend» RF28 |
| | RF29 Ajustar prioridades | «include» Contactar a cliente para validar |
| DIRECTOR | RF34 Gestionar proyecto | *Validar serial de proyecto* «extend» RF34 |
| | RF40 Eliminar Proyectos | «include» Analizar cliente y autorizar eliminación |

En el modelo, además: *Validar serial de proyecto* «include» RF40, RF13, RF19, RF12 y RF34 (circular); *Iniciar tarea* «extend» sí mismo; *Validar programa* «include» sí mismo. Hay asociaciones actor–caso duplicadas.

**Errores de modelado**
- "Validar/Ingresar/Consultar serial" aparece en **tres variantes** y se usa como include, como extend y como caso base. Es el mismo antipatrón de seguridad por serial.
- "Validar serial «extend» RF34": una validación previa no es una extensión.
- *Iniciar tarea* «extend» *Revisar tareas*: iniciar una tarea es un cambio de estado, un objetivo en sí mismo (HU-5.3), no una extensión de "revisar".
- *Contactar a…* («include» en RF07, RF22 y RF29) son acciones de comunicación fuera del sistema y no se modelan como casos.
- **RF07: el Cliente asigna prioridades.** Choca con la separación de roles nueva: el cliente solo ve hitos, avance y entregables. La prioridad del cliente puede rescatarse como un **campo de la solicitud** ("urgencia deseada"), no como un poder sobre la planificación.
- *RF03 Validar proyecto* (Cliente) es ambiguo. ¿Valida el alcance o aprueba el resultado?
- *RF40 Eliminar Proyectos*: borrar físicamente rompe la trazabilidad.
- No existe la **solicitud** como entrada del flujo, ni los **hitos**.
- Los casos tienen nombres en mayúsculas mezcladas y el sistema no tiene descripción.

**Qué se rescata y cómo se mejora**

| Viejo | Nuevo |
|---|---|
| RF02 Consultar proyectos (Cliente) | HU-4.4 Lista de proyectos según el rol + HU-4.5 Seguimiento del cliente |
| RF03 Validar proyecto | HU-6.3 Aprobación del cliente (por entregable) |
| RF07 Asignar prioridades (Cliente) | Campo "prioridad/urgencia" en la Solicitud (HU-3.1). **No está en el backlog** |
| RF12/RF13 Revisar/Consultar tareas | HU-5.2 Ver mis tareas |
| *Iniciar tarea* | HU-5.3 Actualizar el estado de una tarea |
| RF19 Revisar objetivos | Hitos del proyecto (HU-4.2, HU-4.5) |
| RF21 Asignar tareas | HU-5.1 Crear y asignar tareas |
| RF22 Revisar progreso | HU-5.4 Avance calculado + HU-8.2 Panel del Supervisor |
| RF28 Gestionar versiones + Consultar historial | Versiones de entregable (HU-6.1) + HU-7.2 Línea de tiempo |
| RF29 Ajustar prioridades | Prioridad de proyecto o tarea. **No está en el backlog** |
| RF34 Gestionar proyecto | HU-4.1 Planificación + HU-4.6 Cambiar estado |
| RF40 Eliminar Proyectos + autorización | HU-4.6 **Cancelar** con motivo (borrado lógico). La aprobación del Director ya vive en HU-3.6 |

### 1.5 Gestión de Recursos (`Gestion de recursos.png`; sin `.mdj` propio, ver §0)

**Qué contiene** (leído del PNG)

| Actor | Casos de uso y relaciones |
|---|---|
| Supervisor | *gestion recursos* «include» *Ingreso datos Programa* y «extend» → *Ajuste prioridades*; *revisar los programas* «include» *busqueda programas* |
| Cliente | *Visualizar progreso* «include» *ingreso serial proyecto*; *Consultar programas* con "+extend" → *busqueda programas* y «extend» → *ingresar credencia cliente* |
| Trabajador | *accerder a recursos* «include» *Ingreso datos programa*; *Consultar recursos* «extend» → *Consultar proyectos* e «include» *ingresar datos programa* |
| Director | *Modificar recursos* «include» *Ingreso datos programa*; *establecer programas* «include» *Consultar proyectos* y "+extend" → *asignar prioridad* |

**Errores de modelado**
- "+extend" está escrito como texto libre, no como estereotipo «extend».
- *Ingreso datos programa* aparece **tres veces** con mayúsculas distintas.
- Las extensiones van en sentido contrario: la flecha sale del base y llega al opcional.
- Se confunden "recurso" (equipos, licencias) con "programa" (software). El módulo trata más de programas y prioridades que de recursos.
- "ingresar credencia cliente" como extensión del cliente es otra vez autenticación modelada como caso de uso.
- Errores de escritura: "accerder", "credencia".

**Qué se rescata y cómo se mejora**
- La idea de **recursos asignados a un proyecto con disponibilidad** (cantidad) → tabla `recurso` + `proyecto_recurso` (ver modelo propuesto). La visión lo menciona ("Equipo y recursos asignados") pero **el backlog no tiene historia de recursos materiales**, solo de equipo (HU-4.3).
- *Visualizar progreso* (Cliente) → HU-4.5.
- "Programas" → etiqueta de **tecnologías** del proyecto (opcional, ver §8).

### 1.6 Análisis y reportes (`Analisis y desarrollo.png` / `.mdj`)

**Qué contiene**

| Actor | Casos de uso y relaciones |
|---|---|
| Cliente | *Compartir calendario* «include» *Contactar a un supervisor*; *Analizar cambios* «extend» y *Añadir comentarios* «extend» *Compartir calendario* |
| Trabajador | *Reportar recursos* «include» *Contactar a un supervisor*; *Reportar trabajo* «include» *Cargar Archivos* y *Añadir comentarios* «extend» *Reportar trabajo*; *Solicitar permisos* «include» *Contactar a un supervisor* |
| Supervisor | *Solicitar permisos* «include» *Contactar a un supervisor*; *Acceder a KPIs*, extendido por *Asignar prioridades* y *Asignar objetivos*; *Analizar datos*, extendido por *Contactar a trabajadores* |
| Director | *Supervizar sistema*, extendido por *Realizar cambios de permisos*; *Gestionar permisos* «include» *Analizar permisos solicitados*; *Gestionar KPIs*, extendido por *Asignar objetivos* (y por sí mismo en el modelo) |

**Errores de modelado**
- *Contactar a un supervisor* está **tres veces** como elementos distintos, y *Solicitar permisos*, *Asignar objetivos* y *Añadir comentarios* dos veces cada uno. Debería ser un único elemento reutilizado.
- *Gestionar KPIs* (Director): **los KPI digitados a mano** son justo lo que la visión elimina. En el sistema nuevo se calculan.
- *Solicitar / Gestionar / Realizar cambios de permisos* es un **flujo de permisos ad hoc** que contradice el RBAC fijo de 4 roles.
- *Supervizar sistema* es un caso sin objetivo medible; además tiene una asociación consigo mismo en el modelo y una falta de ortografía.
- *Compartir calendario* (Cliente): no está claro qué calendario ni con quién.
- El nombre del diagrama ("Análisis y desarrollo" en el archivo, "Análisis y reportes" en el sistema) no coincide.

**Qué se rescata y cómo se mejora**
- *Acceder a KPIs* / *Analizar datos* → **HU-8.1 y HU-8.2** (KPI calculados).
- *Asignar objetivos* a los KPI → **metas por KPI** (p. ej. "≥ 80 % de proyectos a tiempo") para mostrar semáforos. **No está en el backlog.**
- *Reportar trabajo + Cargar archivos + Añadir comentarios* → HU-6.1 (subir entregable) y comentarios.
- *Reportar recursos* (consumo) → hoy nada lo cubre. Un posible "registro de horas" queda fuera del MVP.
- *Compartir calendario* → exportar los hitos en iCal. La visión deja la integración con calendarios fuera del MVP.
- Los permisos se descartan y se reemplazan por roles fijos (HU-1.6).

### 1.7 Resumen transversal de los casos de uso
1. **Descomposición funcional:** pasos de pantalla como casos de uso (ingresar datos, validar credenciales, ingresar serial).
2. **«include»/«extend» mal usados:** dirección invertida, autoinclusiones, inclusiones circulares y "extend" para validaciones obligatorias.
3. **CRUD en lugar de objetivos:** "Gestionar X".
4. **Seguridad por "serial de proyecto"** en lugar de autorización por rol y pertenencia.
5. **Elementos duplicados** y modelos `.mdj` que no coinciden con sus PNG.
6. **Faltan conceptos del dominio nuevo:** Solicitud con estados, Hito, aprobación en dos pasos, Notificación.

**Recomendación:** rehacer un único diagrama de casos de uso por épica a partir del backlog. Un caso por HU con objetivo, sin pasos y con *Iniciar sesión* como precondición.

---

## 2. Diagramas de clases (TRIMESTRE 1)

### 2.1 Versión 1 (`Copia de Diagrama de Clases.png/.mdj`)

**Clases, atributos y operaciones** (los tipos se leen del PNG; en el `.mdj` el tipo va escrito dentro del nombre o como "valor por defecto")

| Clase | Atributos | Operaciones |
|---|---|---|
| **Usuario** | IDUsuario = INT; Correo = Varchar 255; documentoIdentidad INT; NombreCompleto = Varchar 100; TipoDocumento = Varchar 50; Contraseña = Varchar 255; FechaRegistro = Date; Estado = Varchar 50 | registrarUsuario(), autenticar(), actualizarPerfil(), solicitarPermiso() |
| **Cliente** ⟶ Usuario | Proyectos List = Proyecto; Documentos List = Documento | ConsultarProyectos(nombre, serial, fecha), validarProyecto(serial, fecha), asignarPrioridades(), visualizarProgreso(fecha, serial), gestionarDocumentos(), visualizarHistorialCambios(serial), solicitarCambios(serial, IDUsuario), compartirCronograma() |
| **Trabajador** ⟶ Usuario | TareasAsignadas List = Tarea; Especialidad = Varchar 75; RecursosAsignados List = Recurso | revisarTareasAsignadas(), consultarTareasPendientes(), revisarObjetivos(serialProyecto), accederRecursosApoyo(), consultarRecursosDisponibles(), documentarTareas(), reportarRecursosUtilizados(), generarReporteTrabajo() |
| **Supervisor** ⟶ Usuario | ProyectoSupervision List = Proyectos; NivelAutorizacion = INT | asignarTareas(), revisarProgreso(), gestionarVersiones(serial, fecha), ajustarPrioridades(serial), gestionarRecursos(), revisarProgramas(), accederClientes(), accederKPIs(), solicitarPermisos() |
| **Director** ⟶ Usuario | ProgramaGestion List = Programa; ZonasCargo List = ZonaTrabajao | gestionarProyectos(), gestionarEstructuraPrograma(), eliminarProyectos(serial), gestionarRecursos(), establecerProgramas(), gestionarClientes(), definirRoles(), gestionarKPIs(), gestionarPermisos(), supervisarSistema() |
| **Proyecto** | serialProyecto = Varchar 50; nombre Varchar = 255; FechaInicio = Date; FechaFin = Date; Estado = Varchar 50; Prioridad INT; Version List = Version; Recursos List = Recurso; Proframas List = Programa; Tareas List = Tarea | actualizarProyecto(), modificarPrioridad(), generarReporte(), gestionarVersiones() |
| **Tarea** | IDTarea INT; Descripcion = Varchar Max; FechaAsignacion = Date; FechaEntrega = Date; Estado = Varchar 75; Evidencias LIst = Evidencia; RecursosAsignados = Recurso | asignarTarea(), actualizarTarea(), documentarEvidencia(), generarReporte() |
| **Recurso** | Nombre = Varchar 85; Codigo = Varchar 50; Estado = Varchar 50; Tipo = Varchar 75; Cantidad = INT | registrarRecurso(), VerificarRecurso(), asignarAProyecto(), reportarUso(), actualizarEstado() |
| **Programa** | SerialPrograma = INT; Nombre = Varchar 75; Descripcion = Varchar Max; Prioridad = INT; PoryectosAsociado Lit = Proyecto; FechaImplementacion = Date | VerificarPorgrama(), AsignarPrograma(), ActualizarPrioridad(), ActualizarVersion(), VerificarCompatibilidad() |
| **Documento** | NombreDocumento = Varchar 75; Tipo = Varchar 50; FechaCreacion = Date; Estado = Varchar 50; Propietario = Varchar 100 | ValidarDocumento(), AlmacenarDocumento(), ActualizarDocumento() |
| **ZonaTrabajo** | IDZona = INT; nOMBREzONA = Varchar 100; Trabajadores List = Trabajadores | asignarTrabajador(), definirRoles(), gestionarVacantes() |
| **Version** | IDVersion = INT; FechaCreacion = DATE; Descripcion = Varchar Max; Estadoi = Varchar 75 | crearVersion(), registrarCambioVersion() |

**Relaciones y multiplicidades (PNG)**
- Generalización: Cliente, Trabajador, Supervisor y Director heredan de Usuario.
- Cliente 1 — * Documento
- Cliente 1 — * Tarea
- Trabajador * — * Documento
- Trabajador * — * Tarea
- Trabajador * — 1 ZonaTrabajo
- ZonaTrabajo 1 — * Proyecto
- Director 1 — * Proyecto
- Supervisor 1 — * Proyecto
- Supervisor 1 — * Tarea
- Tarea * — * Recurso
- Proyecto * — 1 Programa
- Programa 1 — 1 Version

En el `.mdj` hay además una asociación Cliente–Usuario (navegable), una autoasociación Tarea–Tarea, generalizaciones duplicadas y **ningún tipo de atributo ni multiplicidad guardados en el modelo**. Esos datos solo existen en las etiquetas del dibujo.

### 2.2 Versión 2.0 (`Copia de Diagrama de Clases (2.0).mdj` + `Copia de Diagrama de clases 2.0.png`)

**Comparación con v1:** es **idéntica a v1 más dos cambios**.
1. Clase nueva **Pago**: `ID cliente = INT`, `ID pago = INT`, `Nombre = Varchar 250`, `Fechas estimada = Date`; operación `Consultar Pagos()`. Asociación **Proyecto * — * Pago**.
2. Asociación nueva **Cliente 1 — * Proyecto**. En v1 el cliente solo llegaba a sus proyectos por el atributo `Proyectos List`.

Ningún error de v1 se corrigió. El PNG 2.0 tiene muy baja resolución (1203×862) y es casi ilegible.

### 2.3 Errores de modelado (v1 y v2)
- **Sintaxis UML incorrecta en los tipos:** escriben `+Nombre = Varchar 85`, que en UML significa "valor por defecto 'Varchar 85'". Lo correcto es `+nombre : String [0..1]`. Además usan tipos SQL Server (`Varchar Max`) en un modelo conceptual.
- **Atributos lista que duplican asociaciones:** `Proyectos List`, `Tareas List`, `Version List`, `Recursos List`, `TareasAsignadas List`… Cada relación queda expresada dos veces y puede contradecirse: Proyecto tiene `Version List`, pero en el dibujo Version solo se relaciona con Programa.
- **Herencia de roles:** Cliente, Trabajador, Supervisor y Director como subclases de Usuario. Un objeto no puede cambiar de clase, así que **cambiar el rol (HU-1.6) sería imposible**. El rol debe ser un atributo o enum de Usuario. El Cliente además pertenece a una **empresa** que no existe en el diagrama de clases.
- **Operaciones que son opciones de menú:** `gestionarClientes()`, `supervisarSistema()`, `accederKPIs()`, `definirRoles()`… son pantallas o permisos, no comportamiento del objeto. En la arquitectura nueva van en servicios o controladores por módulo.
- **Multiplicidades dudosas o incorrectas**
  - **Cliente 1 — * Tarea**: el cliente no es dueño de tareas internas; el acceso es justamente lo que la visión le niega.
  - **Programa 1 — 1 Version**: un programa con una sola versión le quita sentido a la clase Version.
  - **Tarea no se relaciona con Proyecto** en el dibujo; solo a través de `Tareas List`.
  - **Documento no se relaciona con Proyecto ni con Tarea.**
  - **ZonaTrabajo 1 — * Proyecto** y **Trabajador * — 1 ZonaTrabajo**: obligan a que un trabajador esté en una sola zona y, por tanto, en los proyectos de esa zona.
  - **Proyecto * — * Pago** (v2): un pago de varios proyectos y con `ID cliente` como atributo es una FK colada en el modelo conceptual.
- **Faltan identificadores** en Recurso (usa `Codigo`), Documento, Pago (los IDs llevan espacio: "ID pago") y Proyecto (el `serialProyecto` Varchar hace de identificador).
- **Nombres:** mezcla de PascalCase y camelCase; errores como `nOMBREzONA`, `Proframas`, `PoryectosAsociado Lit`, `Estadoi`, `VerificarPorgrama`, `ZonaTrabajao`.
- **Estados como Varchar libre**, sin enumeración de valores posibles en Proyecto, Tarea, Documento, Version y Recurso.
- `documentoIdentidad INT`: un documento es un identificador textual (ceros a la izquierda, NIT con dígito de verificación y guion) y no debe ser numérico.
- No hay clases para **Solicitud, Hito, Comentario, Notificación ni Historial/Auditoría**, que son el núcleo del concepto nuevo.

### 2.4 Qué se rescata
- **Usuario:** correo, nombre completo, tipo y número de documento, contraseña (como hash), fecha de registro y estado. Encaja directo con `usuario` (estado: Pendiente de activación / Activa / Desactivada).
- **Trabajador.Especialidad:** útil para asignar equipo (HU-4.3). Se rescata como columna opcional de usuario.
- **Proyecto:** nombre, fechas de inicio y fin, estado y prioridad. `serialProyecto` → `codigo` legible (`PRY-0001`), como el `SOL-0042` de las solicitudes.
- **Tarea:** descripción, fecha de asignación, fecha de entrega (→ `fecha_limite`), estado y **evidencias** (→ adjuntos de tarea o entregable).
- **Recurso:** nombre, código, tipo, estado y cantidad, con relación N:M con Tarea y Proyecto vía tabla puente con cantidad.
- **Documento + Version:** la idea de versionar → `entregable` + `version_entregable`.
- **Supervisor 1 — * Proyecto:** → `proyecto.responsable_id` (HU-3.6: el Supervisor evaluador queda como responsable).
- **Pago:** se deja anotado para "Facturación" (fuera del MVP).

---

## 3. Modelo Entidad-Relación (`MODULO ENTIDAD RELACION SHEN/MODELO ENTIDAD RELACION - MER.png/.dia`)

Notación de Chen hecha con Dia. Cardinalidades leídas de las etiquetas del PNG; en el `.dia` todas las relaciones se llaman "Relación" y las cardinalidades no están en los objetos.

**Entidades y atributos** (PK = clave subrayada; "parcial" = subrayado punteado, que en Chen significa clave parcial de entidad débil y aquí se usó para marcar FKs)

| Entidad | Atributos |
|---|---|
| **Empresa** | IdEmpresa (PK), IdCliente (parcial), IdProyecto (parcial), IdTrabajador (subrayado como PK, pero el `.dia` muestra que es el IdTrabajador de Trabajador conectado por error a Empresa), IdTrabajador (otra vez, simple). **No tiene nombre, NIT ni ningún dato propio.** |
| **Cliente** | IdCliente (PK), Nombre, Documento, TipoDocumento, FechaRegistro, Correo, NumeroProyecto, Idproyecto (parcial), IdProyecto (parcial, duplicado), Idpago (parcial) |
| **Usuario** | IdUsuario (PK), IdCliente (marcado PK **y** parcial), Nombre, Documento, TipoDocumento, FechaRegistro, Correo, NumeroProyecto, Idproyecto, IdProyecto, Idpago. Es **copia literal de Cliente** más IdUsuario |
| **Trabajador** | Nombre, Documento (parcial), TipoDocumento, Correo, FechaDeIngreso, Puesto, IdEmpresa (parcial). Su PK IdTrabajador quedó colgando de Empresa |
| **Director** | ProgramaGestion, ZonasCargo (sin PK) |
| **Supervisor** | ProyectoSupervisor, NivelAutorizacion (sin PK) |
| **Documentacion** | IdDocumentacion (PK), Nombre, FechadeSubida, IdCliente (parcial), IdEmpresa (parcial) |
| **Proyectos** | **IdDocumentacion (PK)** ← error, Nombre, FechaInicio, Descripcion, Estado, Idcliente (parcial), idEmpresa (parcial) |
| **Tarea** | IdTarea (PK), Fecha Asignacion, Fecha Entrega, Estado, **Estado** (dos veces), Evidencia, Recursos Asignados (parcial) |
| **Recurso** | Codigo (PK), Nombre, Estado, Tipo, Cantidad |
| **Zona de trabajo** | IdZona (PK), Nombre zona trabjo, Trabajadores (parcial) |
| **Programa** | Serial Programa (PK), Nombre, Descripcion, Prioridad, Fecha de implementacion, Proyectos asociados |
| **Version** | Numero de version (PK), Descripcion, Fecha de Creacion, Estado |
| **Pago** | IdPago (PK), Nombre, FechaEstimadoPago, IdEmpresa (parcial), Idcliente (parcial) |

**Relaciones y cardinalidades** (PNG)

| Relación | Cardinalidad |
|---|---|
| Empresa — Cliente | 1 : m |
| Cliente — Trabajador, con Documentacion colgando del mismo rombo (relación **ternaria**) | m : m |
| Trabajador — Tarea | m : m |
| Tarea — Recurso | m : m |
| Trabajador — Zona de trabajo, con Proyectos conectado al mismo rombo (**ternaria**) | 1 : m |
| Cliente — Usuario, con Supervisor colgando del rombo (**ternaria**) | 1 : m |
| Usuario — Director | m : 1 |
| Director — Proyectos | 1 : m |
| Proyectos — Programa | m : m |
| Programa — Version | 1 : m |
| Empresa — Pago | m : m |
| Pago — Proyectos | m : m |

**Errores de modelado**
- **Clave primaria errónea:** Proyectos tiene `IdDocumentacion` como PK.
- **Entidades sin PK:** Director, Supervisor y, en la práctica, Trabajador.
- **FKs dibujadas como atributos en el MER conceptual**, y con la notación de clave parcial (punteada), que en Chen es otra cosa. En un MER conceptual las FKs no se dibujan: las expresan las relaciones.
- **Atributos multivaluados sin la notación de doble óvalo:** Trabajadores, Proyectos asociados, Recursos Asignados, ProgramaGestion, ZonasCargo.
- **Datos personales triplicados** en Usuario, Cliente y Trabajador (nombre, documento, tipo, correo). Trabajador ni siquiera se relaciona con Usuario, así que un trabajador no tendría cuenta.
- **Usuario es copia de Cliente** e incluye NumeroProyecto, Idpago, etc. Además, que muchos usuarios dependan de **un** Director (m:1) no tiene sentido en el dominio.
- **Relaciones ternarias accidentales:** por cómo se conectaron las líneas en Dia, Documentacion, Supervisor y Proyectos quedaron unidas a rombos de otras relaciones. Es casi seguro que no era la intención.
- **Relación Supervisor–Proyecto ausente** (sí estaba en el diagrama de clases). **Tarea–Proyecto ausente.**
- **Derivados no marcados:** `NumeroProyecto` y `NumeroTrabajadores` son conteos y deberían ser derivados (óvalo punteado) o calcularse.
- Estado duplicado en Tarea, errores de escritura ("trabjo") y relaciones sin nombre (todas "Relación"). En Chen, la relación debe llevar verbo: *contrata*, *asigna*, *pertenece a*.
- Pago — Empresa m:m y Pago — Proyectos m:m dejan el pago sin dueño claro.

**Qué se rescata y cómo se mejora**
- **Empresa 1 : m Cliente** es la intuición correcta y la base de la **empresa cliente con sus contactos** (HU-2.1, HU-2.2). Hay que darle atributos reales: razón social, NIT y contacto.
- Trabajador.FechaDeIngreso y Puesto → podrían ser columnas de `usuario` para usuarios internos. Puesto es parecido a Especialidad.
- Tarea m:m Recurso y Programa 1:m Version se conservan como ideas: recursos por tarea o proyecto, y versionado (de entregables en el modelo nuevo).
- Se descartan: ZonaTrabajo (lo reemplaza `miembro_proyecto`), Director y Supervisor como entidades (pasan a ser rol) y las FKs como atributos.

---

## 4. Modelo relacional (`MODELO RELACIONAL/`)

Son tres capturas de diagramas de **SQL Server Management Studio** (iconos de llave y conectores de SSMS). Representan **tres iteraciones distintas e incompatibles** del esquema.

### 4.1 Modelo Relacional 01 (el más cercano al MER y al diccionario)

**Tablas** (PK con llave)

| Tabla | Columnas |
|---|---|
| Software | IdSoftware PK, Nombre, IdProyecto |
| Proyectos | IdProyecto PK, Descripcion, FechaInicio, Estado… (hay más columnas ocultas por la barra de desplazamiento) |
| Estado | IdEstado PK, **y nada más** |
| Cliente | Idcliente PK, Nombre, Documento, TipoDocumento, Correo, FechaRegistro, NumeroProyectos, IdProyecto, IdEmpresa, IdPago, IdDocumentacion |
| Empresa | IdEmpresa PK, Idcliente, NumeroTrabajadores, IdProyecto, IdDocumentacion |
| Trabajador | IdTrabajador PK, Nombre, Documento, TipoDocumento, Correo, FechaIngreso, Puesto, IdEmpresa |
| Pago | IdPago PK, Nombre, FechaEstimadaPago, Idcliente |
| Documentacion | IdDocumentacion PK, Nombre, FechadeSubida |

**Relaciones (FK):** Software→Proyectos, Proyectos→Empresa, Estado→Empresa y Estado→Cliente, Cliente↔Empresa (**en los dos sentidos**: Cliente.IdEmpresa y Empresa.Idcliente), Trabajador→Empresa, Pago→Empresa y Pago→Cliente, Documentacion→Empresa y Documentacion→Cliente.

**Errores**
- **FKs circulares** Cliente.IdEmpresa ↔ Empresa.Idcliente. Además, Empresa.Idcliente implica que una empresa tiene **un** solo cliente, lo que contradice el 1:m del MER.
- **FKs de un solo valor para relaciones 1:N o N:M:** Cliente.IdProyecto, Cliente.IdPago, Cliente.IdDocumentacion y Empresa.IdProyecto permiten guardar **un** proyecto o pago por cliente o empresa.
- La tabla **Estado** solo tiene ID: no hay nombre de estado y Proyectos.Estado no la referencia.
- No hay Usuario ni contraseña, ni Tarea, Recurso, Programa o Version: es un modelo incompleto.
- `NumeroProyectos` y `NumeroTrabajadores` son derivados guardados (desnormalización).
- "Software" en este modelo equivale a "Programa" en los demás.

### 4.2 Modelo Relacional 02 (traducción literal del diagrama de clases)

**Tablas**

| Tabla | Columnas |
|---|---|
| usuario | idUsuario PK, correo, documentoIdentidad, nombreCompleto, tipoDocumento, contrasena, fechaRegistro, estado |
| cliente | idCliente PK, **proyectos**, **documentos** |
| trabajador | idTrabajador PK, **tareasAsignadas**, especialidad, **recursosAsignados** |
| director | idDirector PK, gestionProgramas, zonasCargo |
| supervisor | idSupervisor PK, supervisionProyecto, autorizaciones |
| documento | nombreDocumento, tipoDocumento, numeroDocumento, fechaCreacion, estado, propietario (**sin PK visible**) |
| zonaTrabajo | idZona PK, nombreZona, trabajadoresZona |
| proyecto | idProyecto PK, nombreProyecto, fechaInicio, fechaFin, estadoProyecto, prioridad, **version, recursos, programas, tareas** |
| programa | idPrograma PK, nombrePrograma, descripcionPrograma, prioridadPrograma, proyectoAsociado, fechaImplementacion |
| Version | idVersion PK, fechaCreacion, descripcionVersion, estadoVersion |
| pago | idPago PK, idCliente, nombreCliente, fechaPago |
| tarea | idTarea PK, descripcionTarea, fechaAsignacion, fechaEntrega, estado, evidenciaTarea, recursosTarea |
| recurso | idRecurso PK, nombreRecurso, estadoRecurso, tipoRecurso, cantidadRecurso |

**Relaciones dibujadas:**
- Desde usuario: cliente, trabajador, director, supervisor.
- Desde cliente: documento, tarea, proyecto.
- Desde trabajador: documento, tarea, zonaTrabajo.
- zonaTrabajo→proyecto; director→proyecto; supervisor→proyecto y →tarea.
- proyecto→programa; programa→Version; proyecto→pago; tarea→recurso.

**Errores**
- **Violación de la 1FN:** columnas que guardan listas (`proyectos`, `documentos`, `tareasAsignadas`, `recursosAsignados`, `trabajadoresZona`, `version`, `recursos`, `programas`, `tareas`, `proyectoAsociado`, `recursosTarea`). Es el `List` del diagrama de clases pasado tal cual a SQL.
- **Las relaciones son líneas sin columnas FK que las sostengan.** No se ve qué columna de `tarea` referencia a `cliente` o `trabajador`, ni cómo `director` se enlaza con `usuario`, que no tiene `idUsuario`. Probablemente se unieron PK con PK (relación 1:1 por clave compartida) o con las columnas lista.
- `documento` sin PK.
- **N:M sin tabla puente:** tarea–recurso y trabajador–tarea.
- `pago.nombreCliente` es un dato desnormalizado.
- `tipoDocumento`/`numeroDocumento` en `documento` mezclan el concepto "documento de identidad" con "archivo".

### 4.3 Modelo Relacional 03 (el más maduro; imagen 1058×553, leída con ampliación)

**Tablas** (algunos nombres finales están cortados por el desplazamiento)

| Tabla | Columnas |
|---|---|
| Usuario | id PK, correo, documentoIdentidad, nombreCompleto, tipoDocumento, contraseña, fechaRegistro… |
| Cliente / Trabajador / Supervisor / Director | id PK, id_usuario FK (Trabajador además tiene `especialidad`) → herencia "tabla por subclase" |
| Proyecto | id PK, nombre, fechaInicio, fechaFin, estado, prioridad, id_programa FK, id_cliente FK (+ probablemente id_supervisor e id_director) |
| Tarea | id PK, descripcion, fechaAsignacion, fechaEntrega, estado, evidencias, id_proyecto FK (+ id_trabajador/id_supervisor) |
| Documento | id PK, tipo, fechaCreacion, estado, propietario, contenidoDocumento, id_tarea FK |
| Pago | id PK, monto, nombre, fechaEstimada, fechaPago, estado, id_proyecto FK |
| Recurso | id PK, nombre, codigo, estado, tipo |
| TareaRecurso | id_tarea PK/FK, id_recurso PK/FK, cantidad |
| ProyectoRecurso | id_proyecto PK/FK, id_recurso PK/FK, cantidad |
| Programa | id PK, nombre, descripcion, prioridad, fechaImplementacion |
| Version | id PK, numero, fechaCreacion… |
| ProyectoVersion | id_proyecto PK/FK, id_version PK/FK, fechaAsignacion… |
| ZonaDeTrabajo | id PK, nombreZona |
| TrabajadorZona | id_trabajador PK/FK, id_zona PK/FK |

**Aciertos (lo mejor de todo el material):** las N:M se resuelven con **tablas puente con atributos propios** (`cantidad`, `fechaAsignacion`), se adopta la convención `id` / `id_<tabla>`, Pago tiene monto y estado, y Tarea cuelga de Proyecto.

**Errores**
- Herencia en tablas separadas Cliente/Trabajador/Supervisor/Director con `id_usuario`: el cambio de rol obliga a mover filas entre tablas y nada impide que un usuario esté en dos.
- `Version` cuelga de `Programa` **y** se asocia a `Proyecto` mediante ProyectoVersion. ¿Es versión del programa o del proyecto? Es ambiguo.
- `Tarea.evidencias` sigue siendo una columna de lista, y `Documento.propietario` es texto en vez de FK a usuario.
- `Proyecto.id_programa` deja un solo programa por proyecto, pero el MER tenía m:m.
- Sigue sin existir la **Empresa** (en MR01 sí estaba). Faltan Solicitud, Hito, Historial y Notificación.

### 4.4 Inconsistencias entre los cuatro modelos y el diccionario

| Concepto | Clases | MER | MR01 | MR02 | MR03 | Diccionario |
|---|---|---|---|---|---|---|
| Empresa | — | Sí | Sí | — | — | Sí |
| Usuario | Sí (superclase) | Sí (copia de Cliente) | — | Sí | Sí | Sí |
| Programa / Software | Programa | Programa | **Software** | programa | Programa | **Software** (con Prioridad y FechaImplementacion de Programa) |
| Documento | Documento | **Documentacion** | Documentacion | documento | Documento | Documentacion |
| Clave de Proyecto | serialProyecto Varchar(50) | **IdDocumentacion** | IdProyecto INT | idProyecto | id | serialProyecto VARCHAR(50) |
| Proyecto–Programa | * : 1 | m : m | Software.IdProyecto (1 : N al revés) | línea | Proyecto.id_programa (N : 1) | `programas LIST` |
| Trabajador–Zona | * : 1 | 1 : m (al revés) | — | línea | N : M (TrabajadorZona) | `IDTrabajadores` en Zona |
| Programa–Version | 1 : 1 | 1 : m | — | línea | Version–Programa + ProyectoVersion | Versiones "del proyecto" |
| Tarea–Recurso | * : * | m : m | — | línea directa | TareaRecurso | `RecursosAsignados INT(100)` |
| Pago | v2: * : * con Proyecto | m : m con Empresa y Proyectos | FK a Cliente y Empresa | FK a proyecto | FK a Proyecto | Pago duplicado: (IdPago, Monto, FechaEstimadaPago, IdCliente) y (idCliente, idPago, fechaEstimada) |
| Estado | Varchar en cada tabla | atributo | tabla Estado (solo ID) | columna | columna | tabla Estado (solo ID) + columnas Varchar |

**Cruce con el diccionario (solo lo relevante para los modelos):**
- El diccionario tiene **las operaciones del diagrama de clases convertidas en columnas** en las tablas Director, Supervisor, Trabajador y Cliente: `GestionarKPI LIST`, `EliminarProyecto LIST`, `DefinirRoles LIST`, `GenerarReporte VARCHAR(MAX)`, `SolicitarCambios VARCHAR(MAX)`… Es el error conceptual más grave del material: confunde comportamiento con datos.
- Tipos inválidos o incoherentes:
  - `LIST` no es un tipo SQL.
  - `IdTarea INT` con tamaño 85 y `Estado INT` con tamaño 75.
  - `Codigo` de Recurso es INT (en el diagrama de clases era Varchar 50).
  - `documentoUsuario INT`.
  - `VARCHAR(MAX)`, de SQL Server, en PostgreSQL es `TEXT`.
- Descripciones copiadas y pegadas: la tabla Pago se describe como "todo lo relacionado a los usuarios" y la columna `ZonasCargo` como "el nombre del software".
- Las fechas de las tablas (45633 en número de serie de Excel) corresponden al **7-dic-2024**.
- Conservan valor las descripciones de **Proyecto.estadoProyecto** ("Inactivo, en desarrollo, finalizado"), **Usuario.estado** ("activo, en uso, inactivo"), **Pago.FechaEstimadaPago** ("va mensualmente") y **Recurso.Cantidad** ("cantidad disponible").

---

## 5. Diagramas de actividad (TRIMESTRE 2)

### 5.1 Documentación (`Documentación.png/.mdj`); carriles Trabajador | Sistema

**Flujo**
1. Inicio → *Iniciar Sesion* → decisión (Sí/No).
   - No: *Credenciales Invalidas* → fin.
   - Sí: *Validar Credenciales* → *Credenciales Validas* → *Muestra Menu Sistema*.
2. El menú ramifica, **sin nodo de decisión**, a tres caminos.
   - a. *Cerrar Cesion* → fin.
   - b. **Actualizar perfil:** *Actualizacion perfil* → *Ingresar ID* → decisión. No: *ID invalido* → fin. Sí: *Valida Datos* → *Seleccionar Campo Modificar* → *Abrir Campo Modificar* → *Ingresar Nueva Informacion* → *Actualizar Base de datos* → *Confirmar actualizacion* → decisión. No: *Cancelar cambios* → fin. Sí: *Almacenar Cambios* → fin.
   - c. **Documentar tarea:** *Documentacion Tarea* → *Adjutar Evidencias* → *Verifica Formato Evidencias* → decisión. No: *Formato Invalido* → fin. Sí: *Evidencias Validas* → *Ingresar Datos Documentacion* → *Valida Datos* → *VIncula proyecto mas tarea realizada* → *Verificar Tarea mas proyecto existente* → decisión. No: *proyecto o tarea caducada* → fin. Sí: *Proyecto o tarea Existente* → *Almacena Documentacion* → fin.

**Errores**
- **Dos procesos distintos** (editar perfil y documentar tarea) en una misma actividad llamada "Documentación".
- La **decisión se hace antes de validar:** la decisión de credenciales está en el carril del Trabajador, antes de que el Sistema valide.
- **Resultados modelados como acciones** ("Credenciales Validas", "Evidencias Validas", "Proyecto o tarea Existente") en lugar de *guards* en los flujos de salida.
- *Valida Datos* es **compartida** por los dos procesos y tiene dos salidas sin decisión, lo que en UML significa ejecución paralela implícita. En el modelo, además, los tres nodos se llaman igual (`DecisionNode2`) y uno tiene un flujo hacia sí mismo.
- "Actualizar Base de datos" antes de "Confirmar actualizacion": se guarda y después se pregunta.
- "Ingresar ID" para editar el propio perfil: el sistema ya sabe quién está autenticado.
- Faltan nodos *merge*. Errores de escritura: "Cesion", "Adjutar", "VIncula".

**Qué se rescata**
- **Validar el formato de la evidencia antes de guardarla** → HU-6.1 (tipos permitidos, máximo 25 MB).
- **Verificar que la tarea o proyecto exista y no esté "caducado"** antes de adjuntar → regla nueva: solo se suben entregables a proyectos *En curso* y por miembros del equipo.
- **Confirmar o cancelar cambios** → patrón de UI.

### 5.2 Gestión de Recursos (`Gestion de Recursos.png/.mdj`); carriles supervisor | sistema

**Flujo**
1. Inicio → *Ingreso al sistema*.
   - Si la página está caída: *Pagina Caida* → fin.
   - Si no: *Validar Credenciales*. Inválidas: *Credenciales Invalidas* → fin. Válidas: *Credenciales validas* → *Mostrar Menu Principal*.
2. *Seleccionar Gestion de Recursos* → *Consultar Programas* → *Depliega programas* → *Ingresar Serial del proyecto*.
   - Serial inválida: *Serial Invalida o Caducada* → fin.
   - Si no: *Verifica La Serial del proyecto*. Incorrecta: *Serial Invalida o incorrecta* → fin. Correcta: *Busca Programas* → *Muestra Programa Deseado*.
3. *Revisar Disponibilidad de recrusos* → *Ajustar Prioridades* → *Modificar Prioridades* → *Actualizar Prioridades* → decisión *Confirma Prioridades*.
   - no: *Finaliza el programa* → fin.
   - si: *Registra Cambios* → *Notifica a los usuarios* → fin.

**Errores**
- La serial se valida **dos veces** (en el carril del supervisor y en el del sistema). Las bifurcaciones salen de acciones, no de nodos de decisión.
- "Pagina Caida" como acción del usuario: un fallo técnico no es un paso del proceso.
- La confirmación ocurre **después** de "Actualizar Prioridades".
- El título dice "Recursos", pero el proceso trata de **prioridades de programas**; la disponibilidad de recursos es un único paso sin detalle.
- En el modelo hay tres flujos duplicados Revisar→Ajustar, un `Action1` huérfano y un flujo de *Ingreso al sistema* hacia el nodo inicial (al revés).

**Qué se rescata**
- **"Registra cambios → Notifica a los usuarios"** es exactamente el patrón nuevo: todo cambio de estado escribe en **historial** (HU-7.1) y dispara una **notificación** (HU-9.1). Es el aporte más valioso de este diagrama.
- El cambio de prioridad de un proyecto como evento auditable.

### 5.3 Tareas Cliente Gestión (`Tareas Cliente Gestion.png/.mdj`); carriles CLIENTE | SISTEMA

**Flujo (PNG)**
1. Inicio → *Ingreso al sistema* → *Selecciono la seccion de proyectos* → *Ingreso Serial Proyecto General* → *Clickeo en proyectos*.
2. *Despliega seccion de proyectos* → *Presenta los proyectos disponibles que tiene el usario* → *Selecciona el proyecto que desea visualizar* → *Muestra en pantalla el progreso del proyecto*.
3. Desde ahí, fin o decisión **¿Solicito Cambio?**.
   - NO: vuelve a mostrar el progreso.
   - SI: *Despliega la seccion de peticion en el lateral* → *Clickeo en la peticion comentario* → *Comento la peticion* → *Envio la peticion* → *Guardo la peticion* → fin.

**Errores**
- La decisión "¿Solicito Cambio?" es una **nota o acción suelta** y la decisión está en el carril del SISTEMA, aunque decide el cliente.
- La rama NO de la decisión vuelve a "Muestra progreso", y desde ahí hay **dos salidas sin guard** (al fin y a la decisión).
- "Ingreso Serial Proyecto General" otra vez, aunque el sistema ya "presenta los proyectos que tiene el usuario". El serial sobra.
- El `.mdj` tiene **dos carriles llamados CLIENTE** y acciones que no aparecen en el PNG: *El supervisor accede a la seccion de recursos*, *Seleccionar seccion recursos*, *Modificar Recursos*, *Anadir Eliminar Ajustar*. En el carril del cliente, eso implicaría que **el cliente modifica recursos**.
- Hay nodos Fork, Join y Merge declarados pero sin usar. Los nombres de las acciones son descripciones de UI ("Clickeo", "Despliega…en el lateral").

**Qué se rescata**
- El **portal del cliente**: ver sus proyectos → ver avance → dejar una petición o comentario. Encaja con HU-4.4, **HU-4.5** y HU-3.7, y con "pedir cambios" de HU-6.3.
- La "petición" del cliente es el antecesor de la **Solicitud** (la visión: "Peticiones → Solicitudes").

---

## 6. Diagrama de secuencia (`DIAGRAMA DE SECUENCIAS/secuencia.PNG/.mdj`)

**Lifelines:** Trabajdor, Informe, Proyecto, Reporte y analisis.

**Mensajes** (los marcados "reply" son de retorno)

| # | Mensaje | De → a |
|---|---|---|
| 1 | Accede Sesion Informes | Trabajdor → Informe |
| 2 | Muestra Seccion de Informes (reply) | Informe → Trabajdor |
| 3 | Accede Fuente Proyectos | Trabajdor → Proyecto |
| 4 | Consulta proyectos | Proyecto → Proyecto (auto) |
| 5 | Muestra Proyectos (reply) | Proyecto → Trabajdor |
| 6 | Crea Nueva Documentacion | Trabajdor → Informe |
| 7 | Muestra Formulario (reply) | Informe → Trabajdor |
| 8 | Selecciona Datos relevantes | Trabajdor → Informe |
| 9 | Envia Datos | Informe → Proyecto |
| 10 | Procesa Datos | Proyecto → Reporte y analisis |
| 11 | Devuelve Reporte y Analisis (reply) | Reporte y analisis → Proyecto |
| 12 | Envia Reporte y Analisis (reply) | Proyecto → Informe |
| 13 | Valida Datos (reply) | Informe → Trabajdor |
| 14 | Realiza el Reporte | Trabajdor → Informe |
| 15 | Muestra Vista Previa (reply) | Informe → Trabajdor |
| 16 | Confirma Reporte | Trabajdor → Informe |
| 17 | Guarda Reporte | Informe → Proyecto |

Fragmentos combinados: "Datos Incompletos" [Notifica Datos Faltantes] y "Error en el procesamiento" [Modifica Error en el Procesamiento]. Los dos tienen operador **`seq`**.

**Errores**
- **Fragmentos mal usados:**
  - el operador `seq` no expresa alternativa; debería ser `alt` u `opt`;
  - están **debajo** del flujo y **vacíos**, sin cubrir ningún mensaje;
  - los *guards* son acciones ("Notifica…") en lugar de condiciones (`[datos incompletos]`).
- **Lifelines sin estereotipo:** no se distingue actor, *boundary*, *control* ni *entity*. "Trabajdor" se dibujó como caja, no como actor, y tiene una errata.
- El mensaje 12 está marcado como *reply* aunque no responde a una llamada de Informe. El 13, "Valida Datos", es una validación que el sistema hace por dentro y no un mensaje de retorno al usuario.
- Mezcla "Documentacion" (mensaje 6) e "Informe/Reporte": no se sabe si el resultado es un entregable o un reporte.
- Falta la activación del Trabajador y faltan los parámetros (qué proyecto, qué datos).
- `Collaboration1` está llena de basura (Role1..Role17, Gate1).

**Qué se rescata y cómo se mejora**
El proceso "elegir proyecto → seleccionar datos → procesar análisis → vista previa → confirmar → guardar" es el antecesor de **HU-8.3 Exportar reporte de proyecto a PDF**. Rehecho con la arquitectura nueva (REST + capas):

```mermaid
sequenceDiagram
    actor U as Supervisor/Cliente
    participant FE as React (Proyecto)
    participant C as ReporteController
    participant S as ReporteService
    participant A as Autorizacion
    participant R as ProyectoRepository / KpiQueries
    participant P as PdfGenerator
    U->>FE: Exportar reporte
    FE->>C: GET /api/proyectos/{id}/reporte.pdf
    C->>S: generar(id, usuario)
    S->>A: puedeVer(usuario, proyecto)
    alt sin acceso
        A-->>S: denegado
        S-->>C: AccessDenied
        C-->>FE: 403 Problem Details
    else con acceso
        S->>R: datos generales, avance por hito, entregables
        R-->>S: datos (filtrados si es Cliente)
        S->>P: render(datos, fechaGeneracion)
        P-->>S: bytes PDF
        S-->>C: PDF
        C-->>FE: 200 application/pdf
    end
```

---

## 7. Modelo de dominio propuesto (borrador)

Criterios:
- PostgreSQL con IDs `bigint generated always as identity`. Se puede usar `uuid` si se prefiere no exponer secuencias en la API.
- Estados con `CHECK` o un tipo `enum`, alineados con los flujos del backlog.
- Sin columnas lista y sin derivados guardados: los KPI son **vistas o consultas**.
- `snake_case` en singular y timestamps con zona (`timestamptz`).

| # | Tabla | Atributos clave | PK / FK / restricciones | Rescatado de |
|---|---|---|---|---|
| 1 | **empresa_cliente** | razon_social, nit, telefono, direccion, correo_contacto, activa, creada_en | PK id; `UNIQUE(nit)` | MER/MR01 *Empresa* (con datos reales) |
| 2 | **usuario** | nombre_completo, correo, tipo_documento (CC/CE/NIT/PAS), numero_documento `varchar(20)`, password_hash, rol (CLIENTE/TRABAJADOR/SUPERVISOR/DIRECTOR), estado (PENDIENTE_ACTIVACION/ACTIVA/DESACTIVADA), especialidad, empresa_cliente_id, intentos_fallidos, bloqueado_hasta, creado_en | PK id; `UNIQUE(correo)`; FK empresa_cliente_id → empresa_cliente (N:1, **obligatoria si rol = CLIENTE y nula si no**, con `CHECK`) | *Usuario* (clases, MR02/03, diccionario) + *Trabajador.Especialidad* |
| 3 | **token_cuenta** | tipo (ACTIVACION/RECUPERACION), token_hash, expira_en, usado_en | PK id; FK usuario_id (N:1) | nuevo (HU-1.1, 1.2, 1.5) |
| 4 | **solicitud** | codigo (SOL-0042), titulo, descripcion, tipo, prioridad_cliente, fecha_deseada, estado (NUEVA/EN_EVALUACION/INFO_SOLICITADA/RECOMENDADA/APROBADA/RECHAZADA), alcance, estimacion_semanas, motivo_rechazo, creada_en, evaluada_en, decidida_en | PK id; `UNIQUE(codigo)`; FK empresa_cliente_id, creada_por → usuario, evaluador_id → usuario (null), decidida_por → usuario (null) | "Peticiones" + RF07 *Asignar prioridades* (cliente) |
| 5 | **comentario** | cuerpo, interno (bool), creado_en | PK id; FK autor_id → usuario; FK solicitud_id (null); FK entregable_id (null); `CHECK` exactamente uno de los dos | *Añadir comentarios*, *Contactar a…*, "petición comentario" |
| 6 | **archivo** | nombre_original, tipo_mime, tamano_bytes, ruta_almacenamiento, sha256, subido_en | PK id; FK subido_por → usuario | *Documento*, *Evidencias* |
| 7 | **comentario_adjunto** | — | PK (comentario_id, archivo_id) | HU-3.5 "adjunto un archivo" |
| 8 | **proyecto** | codigo (PRY-0001), nombre, descripcion, fecha_inicio, fecha_fin, estado (PLANIFICACION/EN_CURSO/PAUSADO/CERRADO/CANCELADO), prioridad `smallint`, motivo_cancelacion, cerrado_en, creado_en | PK id; `UNIQUE(codigo)`; FK solicitud_id `UNIQUE` (1:1); FK empresa_cliente_id; FK responsable_id → usuario (Supervisor); `CHECK(fecha_fin >= fecha_inicio)` | *Proyecto* (serialProyecto → codigo, Prioridad, Estado, fechas) + *Supervisor 1—* Proyecto* |
| 9 | **miembro_proyecto** | asignado_en | PK (proyecto_id, usuario_id); FKs | reemplaza *ZonaTrabajo*/*TrabajadorZona* y *Trabajador*—*Proyecto* |
| 10 | **hito** | nombre, descripcion, fecha_objetivo, orden, completado_en | PK id; FK proyecto_id (N:1) | *RF19 Revisar objetivos*, cronograma |
| 11 | **tarea** | titulo, descripcion, estado (POR_HACER/EN_CURSO/EN_REVISION/HECHA), prioridad, fecha_asignacion, fecha_limite, completada_en | PK id; FK hito_id (N:1); FK asignado_a → usuario (null); FK creada_por → usuario | *Tarea* (FechaAsignacion, FechaEntrega, Estado) |
| 12 | **entregable** | titulo, descripcion, estado (BORRADOR/REVISION_INTERNA/PUBLICADO/APROBADO/CAMBIOS_SOLICITADOS), version_actual, aprobado_en | PK id; FK hito_id (N:1); FK aprobado_por → usuario (null) | *Documento*/*Documentacion* |
| 13 | **version_entregable** | numero, notas, subida_en | PK id; FK entregable_id; FK archivo_id; FK subida_por; `UNIQUE(entregable_id, numero)` | *Version* (IDVersion, FechaCreacion, Descripcion) |
| 14 | **revision_entregable** | tipo (INTERNA/CLIENTE), resultado (APROBADO/CAMBIOS/DEVUELTO), comentario, revisado_en | PK id; FK version_id; FK revisor_id → usuario | nuevo (KPI "rondas de revisión") |
| 15 | **recurso** *(Should/Could)* | codigo, nombre, tipo, cantidad_total, estado | PK id; `UNIQUE(codigo)` | *Recurso* (clases, MER, MR03) |
| 16 | **proyecto_recurso** *(Should/Could)* | cantidad, desde, hasta | PK (proyecto_id, recurso_id); FKs | MR03 *ProyectoRecurso* (y *TareaRecurso*, si hace falta) |
| 17 | **evento_historial** | entidad_tipo, entidad_id, accion, valor_anterior `jsonb`, valor_nuevo `jsonb`, visible_cliente, ocurrido_en | PK id; FK actor_id → usuario; FK proyecto_id (null, para la línea de tiempo); **solo INSERT** (sin permisos de UPDATE ni DELETE para el usuario de la app) | "Historial de cambios", *Registra Cambios* |
| 18 | **notificacion** | tipo, titulo, enlace, leida_en, creada_en, estado_correo (PENDIENTE/ENVIADO/FALLIDO), intentos_correo | PK id; FK destinatario_id → usuario | *Notifica a los usuarios* |
| 19 | **preferencia_notificacion** *(Could)* | por_correo | PK (usuario_id, tipo) | nuevo (HU-9.3) |
| — | **KPI** | vistas SQL: `v_kpi_tiempo_respuesta`, `v_kpi_proyectos_a_tiempo`, `v_kpi_rondas_revision`, `v_kpi_carga_trabajador`, `v_avance_hito` | no son tablas | reemplaza *Gestionar KPIs* manual |

**Cardinalidades principales**
- empresa_cliente 1 — N usuario (rol Cliente)
- empresa_cliente 1 — N solicitud
- solicitud 1 — 0..1 proyecto
- proyecto N — M usuario, vía miembro_proyecto
- proyecto 1 — N hito
- hito 1 — N tarea
- hito 1 — N entregable
- entregable 1 — N version_entregable
- version_entregable 1 — N revision_entregable
- solicitud 1 — N comentario y entregable 1 — N comentario
- usuario 1 — N notificacion
- proyecto 1 — N evento_historial
- proyecto N — M recurso, vía proyecto_recurso

**Decisiones de diseño frente al modelo viejo**
- **Rol como columna, no herencia** (ni subclases ni tablas Cliente/Trabajador/Supervisor/Director). HU-1.6 exige poder cambiar el rol.
- **El avance del hito no se guarda:** se calcula (HU-5.4).
- **No se guardan conteos** como `NumeroProyectos` o `NumeroTrabajadores`.
- **No hay "serial" como credencial:** `codigo` solo es un identificador legible para personas. La autorización va por rol y pertenencia.
- **No se borran proyectos:** se cancelan (estado + motivo).

```mermaid
erDiagram
    EMPRESA_CLIENTE ||--o{ USUARIO : "tiene contactos"
    EMPRESA_CLIENTE ||--o{ SOLICITUD : "crea"
    USUARIO ||--o{ TOKEN_CUENTA : "recibe"
    USUARIO ||--o{ SOLICITUD : "registra"
    USUARIO |o--o{ SOLICITUD : "evalua"
    SOLICITUD ||--o| PROYECTO : "origina"
    EMPRESA_CLIENTE ||--o{ PROYECTO : "es duena de"
    USUARIO ||--o{ PROYECTO : "es responsable"
    PROYECTO ||--o{ MIEMBRO_PROYECTO : "tiene"
    USUARIO ||--o{ MIEMBRO_PROYECTO : "participa"
    PROYECTO ||--o{ HITO : "se divide en"
    HITO ||--o{ TAREA : "contiene"
    USUARIO |o--o{ TAREA : "asignada a"
    HITO ||--o{ ENTREGABLE : "contiene"
    ENTREGABLE ||--|{ VERSION_ENTREGABLE : "versiona"
    VERSION_ENTREGABLE }o--|| ARCHIVO : "usa"
    VERSION_ENTREGABLE ||--o{ REVISION_ENTREGABLE : "recibe"
    USUARIO ||--o{ REVISION_ENTREGABLE : "revisa"
    SOLICITUD ||--o{ COMENTARIO : "hilo"
    ENTREGABLE ||--o{ COMENTARIO : "hilo"
    USUARIO ||--o{ COMENTARIO : "escribe"
    COMENTARIO ||--o{ COMENTARIO_ADJUNTO : "adjunta"
    ARCHIVO ||--o{ COMENTARIO_ADJUNTO : "es"
    PROYECTO ||--o{ PROYECTO_RECURSO : "usa"
    RECURSO ||--o{ PROYECTO_RECURSO : "asignado"
    PROYECTO |o--o{ EVENTO_HISTORIAL : "registra"
    USUARIO ||--o{ EVENTO_HISTORIAL : "actor"
    USUARIO ||--o{ NOTIFICACION : "recibe"
    USUARIO ||--o{ PREFERENCIA_NOTIFICACION : "configura"

    EMPRESA_CLIENTE {
        bigint id PK
        varchar razon_social
        varchar nit UK
        varchar telefono
        varchar correo_contacto
        boolean activa
        timestamptz creada_en
    }
    USUARIO {
        bigint id PK
        varchar nombre_completo
        varchar correo UK
        varchar tipo_documento
        varchar numero_documento
        varchar password_hash
        varchar rol "CLIENTE|TRABAJADOR|SUPERVISOR|DIRECTOR"
        varchar estado "PENDIENTE_ACTIVACION|ACTIVA|DESACTIVADA"
        varchar especialidad
        bigint empresa_cliente_id FK "solo rol CLIENTE"
        smallint intentos_fallidos
        timestamptz bloqueado_hasta
        timestamptz creado_en
    }
    TOKEN_CUENTA {
        bigint id PK
        bigint usuario_id FK
        varchar tipo "ACTIVACION|RECUPERACION"
        varchar token_hash UK
        timestamptz expira_en
        timestamptz usado_en
    }
    SOLICITUD {
        bigint id PK
        varchar codigo UK "SOL-0042"
        bigint empresa_cliente_id FK
        bigint creada_por FK
        bigint evaluador_id FK
        bigint decidida_por FK
        varchar titulo
        text descripcion
        varchar tipo
        smallint prioridad_cliente
        date fecha_deseada
        varchar estado
        text alcance
        smallint estimacion_semanas
        text motivo_rechazo
        timestamptz creada_en
        timestamptz evaluada_en
        timestamptz decidida_en
    }
    PROYECTO {
        bigint id PK
        varchar codigo UK "PRY-0001"
        bigint solicitud_id FK "UNIQUE"
        bigint empresa_cliente_id FK
        bigint responsable_id FK
        varchar nombre
        text descripcion
        date fecha_inicio
        date fecha_fin
        varchar estado
        smallint prioridad
        text motivo_cancelacion
        timestamptz cerrado_en
    }
    MIEMBRO_PROYECTO {
        bigint proyecto_id PK, FK
        bigint usuario_id PK, FK
        timestamptz asignado_en
    }
    HITO {
        bigint id PK
        bigint proyecto_id FK
        varchar nombre
        date fecha_objetivo
        smallint orden
        timestamptz completado_en
    }
    TAREA {
        bigint id PK
        bigint hito_id FK
        bigint asignado_a FK
        bigint creada_por FK
        varchar titulo
        text descripcion
        varchar estado "POR_HACER|EN_CURSO|EN_REVISION|HECHA"
        smallint prioridad
        date fecha_limite
        timestamptz completada_en
    }
    ENTREGABLE {
        bigint id PK
        bigint hito_id FK
        varchar titulo
        varchar estado
        int version_actual
        bigint aprobado_por FK
        timestamptz aprobado_en
    }
    VERSION_ENTREGABLE {
        bigint id PK
        bigint entregable_id FK
        int numero "UNIQUE con entregable_id"
        bigint archivo_id FK
        bigint subida_por FK
        text notas
        timestamptz subida_en
    }
    REVISION_ENTREGABLE {
        bigint id PK
        bigint version_id FK
        bigint revisor_id FK
        varchar tipo "INTERNA|CLIENTE"
        varchar resultado
        text comentario
        timestamptz revisado_en
    }
    ARCHIVO {
        bigint id PK
        varchar nombre_original
        varchar tipo_mime
        bigint tamano_bytes
        varchar ruta_almacenamiento
        char sha256
        bigint subido_por FK
        timestamptz subido_en
    }
    COMENTARIO {
        bigint id PK
        bigint autor_id FK
        bigint solicitud_id FK
        bigint entregable_id FK
        text cuerpo
        boolean interno
        timestamptz creado_en
    }
    COMENTARIO_ADJUNTO {
        bigint comentario_id PK, FK
        bigint archivo_id PK, FK
    }
    RECURSO {
        bigint id PK
        varchar codigo UK
        varchar nombre
        varchar tipo
        int cantidad_total
        varchar estado
    }
    PROYECTO_RECURSO {
        bigint proyecto_id PK, FK
        bigint recurso_id PK, FK
        int cantidad
        date desde
        date hasta
    }
    EVENTO_HISTORIAL {
        bigint id PK
        bigint actor_id FK
        bigint proyecto_id FK
        varchar entidad_tipo
        bigint entidad_id
        varchar accion
        jsonb valor_anterior
        jsonb valor_nuevo
        boolean visible_cliente
        timestamptz ocurrido_en
    }
    NOTIFICACION {
        bigint id PK
        bigint destinatario_id FK
        varchar tipo
        varchar titulo
        varchar enlace
        timestamptz leida_en
        varchar estado_correo
        smallint intentos_correo
        timestamptz creada_en
    }
    PREFERENCIA_NOTIFICACION {
        bigint usuario_id PK, FK
        varchar tipo PK
        boolean por_correo
    }
```

---

## 8. Cosas del modelo viejo que el backlog nuevo no cubre (vale la pena considerarlas)

| Concepto viejo | Dónde aparecía | Propuesta |
|---|---|---|
| **Prioridad** del proyecto, la tarea y el programa; "Asignar/Ajustar prioridades" (RF07, RF29) | Clases, MER, diccionario, actividad "Gestión de Recursos" | Ninguna HU tiene prioridad. Agregar `prioridad` a Solicitud (como urgencia que indica el cliente), Proyecto y Tarea, y usarla para ordenar bandejas (HU-3.3, HU-5.2). **Recomendado.** |
| **Recursos materiales** con cantidad y disponibilidad (Recurso, TareaRecurso, ProyectoRecurso) | Clases, MER, MR03, casos de uso de Recursos | La visión los menciona ("Equipo y recursos asignados al proyecto"), pero el backlog solo tiene equipo humano (HU-4.3). O se agrega una HU *Should* "Asignar recursos al proyecto", o se saca de la visión. |
| **Código legible del proyecto** (serialProyecto) | Clases, diccionario | El backlog solo da código a la solicitud (SOL-0042). Agregar `PRY-0001`. |
| **Metas u objetivos de los KPI** ("Asignar objetivos") | Casos de uso de Análisis | Las HU-8.x muestran KPI pero sin umbrales. Una tabla `meta_kpi` (kpi, valor_objetivo) permitiría semáforos en el panel. *Could.* |
| **Evidencias de tarea** | Clase Tarea, actividad Documentación | No hay adjuntos en tareas, solo entregables por hito. Se puede reutilizar `archivo` con `tarea_adjunto` como evidencia interna. *Could.* |
| **Especialidad o puesto del trabajador** | Clase Trabajador, MER (Puesto) | Útil al asignar equipo (HU-4.3 "ver la carga antes de asignar"). Columna opcional en usuario. |
| **Tipo y número de documento de identidad** del usuario | Usuario (todos los modelos) | El backlog pide nombre, correo y rol. Para Colombia (CC/NIT) puede ser útil; opcional. |
| **Pagos** (monto, fecha estimada, fecha de pago, estado, mensual) | Clases v2, MER, MR01–03, diccionario | Fuera del MVP (Facturación). Conservar el diseño de MR03 `Pago(monto, fecha_estimada, fecha_pago, estado, proyecto_id)` para una épica futura. |
| **Programas, software o tecnologías** del proyecto con versión | Programa, Version, Software | No hay equivalente. Si interesa, una tabla `tecnologia` N:M con proyecto (etiquetas). No confundir con las versiones de entregable. |
| **Zonas de trabajo o áreas** | ZonaTrabajo | Reemplazada por `miembro_proyecto`. Si la agencia crece, podría volver como "equipo/área" para filtrar KPI de carga. |
| **Compartir cronograma o calendario** (Cliente) | Clase Cliente, casos de uso de Análisis | Exportar hitos en `.ics` (solo lectura) sería barato y no requiere integración. La visión saca "integración con calendarios" del MVP; un `.ics` estático es otra cosa. *Could.* |
| **Reportar recursos utilizados / reporte de trabajo** (consumo, horas) | Trabajador, casos de uso de Análisis | No existe registro de tiempo. Daría KPI de esfuerzo real frente al estimado (la solicitud ya guarda `estimacion_semanas`). Post-MVP. |
| **Confirmación antes de guardar o cancelar cambios** | Actividad Documentación | Regla de UX, no de backlog. |
| **Validar que el proyecto o tarea no esté "caducado"** antes de documentar | Actividad Documentación | Agregar el criterio a HU-6.1: solo se suben entregables si el proyecto está *En curso* (no Cerrado, Cancelado ni Pausado). |
| **Eliminar proyectos con autorización del Director** (RF40) | Casos de uso de Proyectos | El backlog solo tiene Cancelar (lo correcto). Conviene escribir de forma explícita que **no existe borrado físico**. |
| **Solicitud de permisos** (Trabajador/Supervisor → Director) | Casos de uso de Análisis | Se descarta a propósito (RBAC fijo). Dejarlo anotado como decisión. |
