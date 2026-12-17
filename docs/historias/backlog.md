---
id: BACKLOG
tipo: backlog
estado: aprobado
version: 1.4
actualizado: 2026-12-15
resumen: "10 épicas (E1..E10), historias HU-x.y en Gherkin y tareas técnicas T-10.x; fuente de verdad que se carga en Jira. Archivo largo: buscar por ID."
relacionados: [docs/01-vision.md, docs/03-dominio.md, scripts/jira-cargar-backlog.ps1]
---

# Backlog de IGOR — Épicas e historias de usuario

> **Fuente de verdad:** este archivo. Se carga en Jira (proyecto IGOR, clave `SCRUM`) con `scripts/jira-cargar-backlog.ps1`.
> **Formato:** las historias siguen INVEST y sus criterios de aceptación van en Gherkin (*Dado / Cuando / Entonces*).
> **Prioridad:** `Must` = imprescindible para el MVP · `Should` = importante, puede quedar para el final del MVP · `Could` = deseable.
> Las estimaciones **no** se ponen aquí: se definen en el refinamiento con el equipo.

**Roles:** Cliente (contacto de una empresa cliente) · Trabajador · Supervisor · Director.

---

## E1 · Acceso y cuentas

Que cada persona entre a IGOR de forma segura y llegue a un panel con lo que le corresponde a su rol. **Sprint 0:** HU-1.1 a HU-1.5. Con ellas queda el camino completo *crear cuenta → activar → iniciar sesión → panel*, y todos los demás módulos se construyen encima de ese panel.

### HU-1.1 · Crear cuenta
**Como** Director **quiero** crear la cuenta de una persona con su rol **para** darle acceso a IGOR sin que tenga que registrarse por su cuenta.

> Las cuentas con rol Cliente no se crean aquí: siempre pertenecen a una empresa y salen de su ficha (HU-2.2).

- **Prioridad:** Must

```gherkin
Escenario: Crear cuenta
  Dado que soy Director
  Cuando creo una cuenta con nombre, correo, tipo y número de documento (CC, CE, NIT o pasaporte) y rol (Trabajador, Supervisor o Director)
  Entonces la cuenta queda en estado "Pendiente de activación"
  Y la persona recibe un correo con un enlace de activación válido por 72 horas

Escenario: Correo duplicado
  Dado que ya existe una cuenta con el correo ana@acme.com
  Cuando intento crear otra con el mismo correo
  Entonces el sistema lo impide y me muestra la cuenta existente

Escenario: Datos inválidos
  Dado que estoy creando una cuenta
  Cuando el correo no tiene un formato válido o falta el rol
  Entonces el sistema me indica qué campo corregir y no crea la cuenta

Escenario: Solo el Director crea cuentas
  Dado que soy Supervisor, Trabajador o Cliente
  Cuando intento crear una cuenta
  Entonces el sistema me niega el acceso

Escenario: Primer Director de la plataforma
  Dado que la plataforma se despliega por primera vez y no existe ningún usuario
  Cuando la aplicación arranca
  Entonces se crea una cuenta de Director con el correo definido en la configuración del servidor
  Y esa persona recibe su enlace de activación
```

### HU-1.2 · Activar cuenta
**Como** persona a la que le crearon una cuenta **quiero** activarla desde el correo que recibí, definiendo mi contraseña, **para** poder entrar a IGOR.

- **Prioridad:** Must

```gherkin
Escenario: Activación correcta
  Dado que recibí un enlace de activación vigente
  Cuando lo abro y defino una contraseña que cumple la política
  Entonces mi cuenta queda "Activa" con el rol que me asignaron
  Y me lleva a iniciar sesión

Escenario: Enlace vencido
  Dado que mi enlace tiene más de 72 horas
  Cuando lo abro
  Entonces veo que venció y puedo pedir que me envíen uno nuevo

Escenario: Contraseña débil
  Dado que estoy activando mi cuenta
  Cuando ingreso una contraseña de menos de 10 caracteres
  Entonces el sistema la rechaza y me explica la política de contraseñas

Escenario: Enlace reutilizado
  Dado que ya activé mi cuenta
  Cuando vuelvo a abrir el mismo enlace
  Entonces el sistema me indica que el enlace ya fue usado
```

### HU-1.3 · Iniciar y cerrar sesión
**Como** usuario con la cuenta activa **quiero** iniciar sesión con mi correo y contraseña **para** acceder a las funciones de mi rol.

- **Prioridad:** Must

```gherkin
Escenario: Inicio de sesión correcto
  Dado que tengo una cuenta activa
  Cuando ingreso mi correo y contraseña correctos
  Entonces entro a mi panel de inicio (HU-1.4)

Escenario: Credenciales incorrectas
  Dado que tengo una cuenta activa
  Cuando ingreso una contraseña incorrecta
  Entonces veo el mensaje "Correo o contraseña incorrectos"
  Y el mensaje no revela si el correo existe

Escenario: Cuenta sin activar
  Dado que mi cuenta está "Pendiente de activación"
  Cuando intento iniciar sesión
  Entonces veo el mismo mensaje que si el correo no existiera
  Y el mensaje me recuerda que, si es mi primera vez, active la cuenta desde el correo que recibí

Escenario: Cuenta desactivada
  Dado que mi cuenta está "Desactivada"
  Cuando intento iniciar sesión con la contraseña correcta
  Entonces el sistema no me deja entrar y me dice que hable con el Director

Escenario: Bloqueo temporal por intentos fallidos
  Dado que fallé el inicio de sesión 5 veces seguidas
  Cuando intento de nuevo antes de 15 minutos
  Entonces el sistema rechaza el intento e indica cuándo puedo volver a intentarlo

Escenario: Cerrar sesión
  Dado que tengo la sesión iniciada
  Cuando cierro sesión
  Entonces vuelvo a la pantalla de inicio de sesión
  Y no puedo acceder a páginas protegidas sin iniciar sesión de nuevo
```

### HU-1.4 · Panel de inicio según el rol
**Como** usuario que acaba de iniciar sesión **quiero** llegar a un panel con el menú y los accesos de mi rol **para** saber qué puedo hacer y llegar rápido a cada módulo.

- **Prioridad:** Must

> En el Sprint 0 el panel es la **base** de la aplicación: el encabezado con mi nombre y rol, el menú lateral según el rol, la opción de cerrar sesión y un espacio de bienvenida. Cada módulo nuevo (clientes, solicitudes, proyectos…) agrega aquí su opción de menú y sus tarjetas de resumen cuando se construya.

```gherkin
Escenario: Panel según el rol
  Dado que inicié sesión como Supervisor
  Cuando llego al panel
  Entonces veo mi nombre, mi rol y solo las opciones de menú permitidas para Supervisor

Escenario: Las opciones de otros roles no existen para mí
  Dado que inicié sesión como Cliente
  Cuando intento abrir directamente la dirección de una página del Director
  Entonces el sistema me niega el acceso
  Y la opción tampoco aparece en mi menú

Escenario: Sesión vencida
  Dado que mi sesión venció por inactividad
  Cuando hago cualquier acción en el panel
  Entonces vuelvo a la pantalla de inicio de sesión
  Y después de entrar regreso a la página donde estaba

Escenario: Funciona en el celular
  Dado que entro desde un celular
  Cuando abro el panel
  Entonces el menú se muestra plegable y el contenido se adapta a la pantalla
```

### HU-1.5 · Recuperar contraseña
**Como** usuario **quiero** restablecer mi contraseña por correo **para** recuperar el acceso si la olvido.

- **Prioridad:** Must

```gherkin
Escenario: Solicitud de recuperación
  Dado que estoy en la pantalla de inicio de sesión
  Cuando pido recuperar la contraseña con mi correo
  Entonces veo un mensaje genérico de "si el correo existe, te enviamos un enlace"
  Y si el correo existe recibo un enlace válido por 30 minutos

Escenario: Restablecimiento correcto
  Dado que tengo un enlace de recuperación vigente
  Cuando defino una nueva contraseña válida
  Entonces puedo iniciar sesión con ella
  Y el enlace deja de funcionar
  Y se cierran las sesiones que tuviera abiertas en otros dispositivos

Escenario: Enlace vencido
  Dado que mi enlace de recuperación tiene más de 30 minutos
  Cuando lo abro
  Entonces veo que venció y puedo pedir uno nuevo
```

### HU-1.6 · Administrar usuarios
**Como** Director **quiero** ver, editar y desactivar las cuentas **para** controlar quién tiene acceso a IGOR.

- **Prioridad:** Must

```gherkin
Escenario: Lista de usuarios
  Dado que soy Director
  Cuando abro la gestión de usuarios
  Entonces veo todas las cuentas con su rol y su estado, y puedo filtrarlas por ambos

Escenario: Cambiar rol
  Dado que Juan es Trabajador
  Cuando le cambio el rol a Supervisor
  Entonces en su próximo inicio de sesión ve el menú de Supervisor
  Y el cambio queda en el historial

Escenario: Desactivar usuario
  Dado que un Trabajador dejó la empresa
  Cuando desactivo su cuenta y confirmo la acción en el aviso que explica sus efectos
  Entonces ya no puede iniciar sesión
  Y su historial y sus tareas se conservan

Escenario: Cancelar la desactivación
  Dado que el sistema me pide confirmar la desactivación de una cuenta
  Cuando cancelo
  Entonces la cuenta sigue activa y no se registra ningún cambio

Escenario: No me puedo desactivar a mí mismo
  Dado que soy el único Director activo
  Cuando intento desactivar mi propia cuenta o quitarme el rol
  Entonces el sistema no lo permite
```

### HU-1.7 · Editar mi perfil
**Como** usuario **quiero** actualizar mis datos y cambiar mi contraseña **para** mantener mi cuenta al día.

- **Prioridad:** Should

```gherkin
Escenario: Cambiar contraseña
  Dado que tengo la sesión iniciada
  Cuando ingreso mi contraseña actual y una nueva válida
  Entonces la contraseña se actualiza

Escenario: Contraseña actual incorrecta
  Dado que tengo la sesión iniciada
  Cuando la contraseña actual que ingreso no coincide
  Entonces el cambio se rechaza

Escenario: No puedo cambiar mi propio rol
  Dado que edito mi perfil
  Cuando reviso los campos disponibles
  Entonces el rol aparece solo como información y no se puede modificar
```

---

## E2 · Clientes

Registrar las empresas cliente y las personas que las representan.

### HU-2.1 · Registrar empresa cliente
**Como** Director **quiero** registrar una empresa cliente **para** poder recibir y gestionar sus solicitudes.

- **Prioridad:** Must

```gherkin
Escenario: Registro correcto
  Dado que soy Director
  Cuando registro una empresa con razón social, NIT y datos de contacto
  Entonces la empresa queda activa y aparece en la lista de clientes

Escenario: NIT duplicado
  Dado que ya existe una empresa con el NIT 900123456
  Cuando intento registrar otra con el mismo NIT
  Entonces el sistema lo impide y me muestra la empresa existente
```

### HU-2.2 · Invitar contactos de un cliente
**Como** Director **quiero** invitar a los contactos de una empresa cliente desde su ficha **para** que entren a su portal ya vinculados a la empresa.

> Reutiliza la creación de cuenta (HU-1.1) y la activación (HU-1.2): la cuenta se crea con rol Cliente y vinculada a la empresa.

- **Prioridad:** Must

```gherkin
Escenario: Invitación enviada
  Dado que la empresa Acme está registrada
  Cuando invito a ana@acme.com como contacto
  Entonces Ana recibe un correo con un enlace de activación válido por 72 horas

Escenario: Reenviar invitación
  Dado que la invitación de Ana venció
  Cuando la reenvío
  Entonces el enlace anterior deja de funcionar y Ana recibe uno nuevo

Escenario: Correo ya registrado
  Dado que ana@acme.com ya tiene una cuenta
  Cuando intento invitarla otra vez
  Entonces el sistema me avisa que la cuenta ya existe
```

### HU-2.3 · Consultar clientes
**Como** Director o Supervisor **quiero** ver la lista de clientes y la ficha de cada uno **para** conocer sus contactos, solicitudes y proyectos.

- **Prioridad:** Must

```gherkin
Escenario: Ficha del cliente
  Dado que existe la empresa Acme con 2 solicitudes y 1 proyecto
  Cuando abro su ficha
  Entonces veo sus datos, sus contactos, sus solicitudes y sus proyectos

Escenario: Búsqueda
  Dado que hay más de 20 clientes
  Cuando busco "acme"
  Entonces la lista muestra solo los clientes cuyo nombre o NIT coinciden
```

---

## E3 · Solicitudes

Que los pedidos de los clientes entren por un único canal y sigan un flujo claro hasta volverse proyecto o cerrarse.

**Estados:** Nueva → En evaluación → (Información solicitada ↔ En evaluación) → Recomendada → Aprobada | Rechazada

### HU-3.1 · Crear solicitud
**Como** Cliente **quiero** registrar una solicitud con lo que necesito **para** que la agencia la evalúe.

- **Prioridad:** Must

```gherkin
Escenario: Solicitud registrada
  Dado que soy Cliente
  Cuando creo una solicitud con título, descripción, categoría, urgencia (baja, media o alta) y fecha deseada
  Entonces queda en estado "Nueva" con un código único, por ejemplo SOL-0042
  Y los Supervisores reciben una notificación

Escenario: Datos incompletos
  Dado que estoy creando una solicitud
  Cuando la envío sin descripción
  Entonces el sistema me indica qué campos faltan y no la registra

Escenario: Posible duplicado
  Dado que mi empresa tiene una solicitud abierta con un título muy parecido
  Cuando creo la nueva solicitud
  Entonces el sistema me la muestra y me pregunta si quiero continuar
```

### HU-3.2 · Consultar mis solicitudes
**Como** Cliente **quiero** ver mis solicitudes y su estado **para** saber en qué va cada una sin tener que preguntar.

- **Prioridad:** Must

```gherkin
Escenario: Lista de solicitudes
  Dado que mi empresa tiene 3 solicitudes
  Cuando abro "Mis solicitudes"
  Entonces veo las 3 con su código, estado y fecha de última actualización

Escenario: Aislamiento entre clientes
  Dado que existe una solicitud de otra empresa
  Cuando intento abrirla con su código o su id
  Entonces el sistema responde que no existe
```

### HU-3.3 · Bandeja de solicitudes
**Como** Supervisor **quiero** una bandeja con las solicitudes pendientes **para** priorizar cuáles evaluar.

- **Prioridad:** Must

```gherkin
Escenario: Bandeja con filtros
  Dado que hay solicitudes en distintos estados
  Cuando filtro por "Nueva" y ordeno por antigüedad
  Entonces veo primero las solicitudes nuevas más antiguas

Escenario: Ordenar por prioridad
  Dado que hay solicitudes evaluadas con distinta prioridad
  Cuando ordeno la bandeja por prioridad
  Entonces veo primero las de prioridad alta y, a igual prioridad, las más antiguas

Escenario: Tomar una solicitud
  Dado que una solicitud está en "Nueva"
  Cuando la tomo para evaluarla
  Entonces pasa a "En evaluación" y quedo como su evaluador
```

### HU-3.4 · Evaluar solicitud
**Como** Supervisor **quiero** registrar mi evaluación de una solicitud **para** recomendar si se acepta o no.

- **Prioridad:** Must

```gherkin
Escenario: Recomendar aprobación
  Dado que evalúo una solicitud
  Cuando registro el alcance, la estimación en semanas y la prioridad, y la recomiendo
  Entonces la solicitud pasa a "Recomendada"
  Y los Directores reciben una notificación

Escenario: Pedir más información
  Dado que a la solicitud le falta información
  Cuando le pido datos al cliente con una pregunta
  Entonces pasa a "Información solicitada" y el cliente recibe un aviso

Escenario: Rechazar
  Dado que la solicitud no es viable
  Cuando la rechazo
  Entonces el sistema me exige una justificación
  Y el motivo queda en el historial de la solicitud
  Y el cliente ve el motivo
```

### HU-3.5 · Responder solicitud de información
**Como** Cliente **quiero** responder las preguntas del Supervisor **para** que mi solicitud siga avanzando.

- **Prioridad:** Must

```gherkin
Escenario: Respuesta enviada
  Dado que mi solicitud está en "Información solicitada"
  Cuando respondo y adjunto un archivo
  Entonces la solicitud vuelve a "En evaluación" y el Supervisor recibe un aviso
```

### HU-3.6 · Aprobar solicitud y crear proyecto
**Como** Director **quiero** aprobar o rechazar las solicitudes recomendadas **para** decidir qué trabajos acepta la agencia.

- **Prioridad:** Must

```gherkin
Escenario: Aprobación
  Dado que una solicitud está "Recomendada"
  Cuando la apruebo
  Entonces pasa a "Aprobada"
  Y se crea un proyecto vinculado con los datos de la solicitud, su prioridad y el Supervisor evaluador como responsable

Escenario: Rechazo del Director
  Dado que una solicitud está "Recomendada"
  Cuando la rechazo con una justificación y confirmo la acción
  Entonces pasa a "Rechazada" y el cliente ve el motivo

Escenario: Solo solicitudes recomendadas
  Dado que una solicitud está en "Nueva"
  Cuando intento aprobarla
  Entonces el sistema no lo permite
```

### HU-3.7 · Comentarios en la solicitud
**Como** Cliente o Supervisor **quiero** dejar comentarios en una solicitud **para** aclarar dudas en el mismo lugar.

- **Prioridad:** Should

```gherkin
Escenario: Comentario visible para ambas partes
  Dado que una solicitud está abierta
  Cuando escribo un comentario
  Entonces aparece en el hilo con mi nombre y la fecha, y la otra parte recibe un aviso
```

### HU-3.8 · Solicitud de cambio sobre un proyecto en curso
**Como** Cliente **quiero** pedir un cambio sobre uno de mis proyectos **para** ajustar el alcance sin abrir un proyecto nuevo.

- **Prioridad:** Should
- **Origen:** RF09 y casos de uso de Proyectos del IGOR original (hueco 3 del rescate, decidido el 2026-12-07).

```gherkin
Escenario: Cambio registrado
  Dado que mi empresa tiene un proyecto "En curso"
  Cuando creo una solicitud de cambio sobre ese proyecto con título, descripción y urgencia
  Entonces queda en estado "Nueva", vinculada al proyecto, y sigue el mismo flujo de evaluación que cualquier solicitud

Escenario: Aprobar un cambio no crea proyecto
  Dado que una solicitud de cambio está "Recomendada"
  Cuando el Director la aprueba
  Entonces pasa a "Aprobada", queda en el historial del proyecto y el Supervisor responsable recibe un aviso
  Y no se crea un proyecto nuevo

Escenario: Solo proyectos propios y activos
  Dado que un proyecto está "Cerrado" o "Cancelado", o es de otra empresa
  Cuando intento pedir un cambio sobre él
  Entonces el sistema no lo permite
```

---

## E4 · Proyectos y planificación

Convertir una solicitud aprobada en un plan: fechas, hitos y equipo.

**Estados del proyecto:** Planificación → En curso → (Pausado ↔ En curso) → Cerrado | Cancelado

### HU-4.1 · Completar la planificación del proyecto
**Como** Supervisor **quiero** definir las fechas y la descripción del proyecto creado **para** dejarlo listo para empezar.

- **Prioridad:** Must

```gherkin
Escenario: Planificación completa
  Dado que un proyecto está en "Planificación"
  Cuando defino fecha de inicio, fecha final, al menos un hito y al menos un trabajador
  Entonces puedo pasarlo a "En curso"

Escenario: Fechas inválidas
  Dado que planifico un proyecto
  Cuando la fecha final es anterior a la de inicio
  Entonces el sistema rechaza el cambio
```

### HU-4.2 · Definir hitos
**Como** Supervisor **quiero** dividir el proyecto en hitos con fecha objetivo **para** que el avance se pueda medir por etapas.

- **Prioridad:** Must

```gherkin
Escenario: Crear hito
  Dado que planifico un proyecto
  Cuando creo el hito "Diseño aprobado" con fecha objetivo dentro del rango del proyecto
  Entonces el hito aparece en la línea de tiempo del proyecto

Escenario: Hito fuera de rango
  Dado que el proyecto termina el 30 de junio
  Cuando creo un hito con fecha objetivo el 15 de julio
  Entonces el sistema me avisa que la fecha está fuera del rango del proyecto
```

### HU-4.3 · Asignar equipo
**Como** Supervisor **quiero** asignar trabajadores al proyecto **para** que sepan en qué proyectos participan.

- **Prioridad:** Must

```gherkin
Escenario: Asignación
  Dado que existen trabajadores activos
  Cuando asigno a Juan al proyecto
  Entonces Juan ve el proyecto en su lista y recibe una notificación

Escenario: Ver la carga antes de asignar
  Dado que voy a asignar trabajadores
  Cuando reviso la lista
  Entonces veo cuántas tareas abiertas tiene cada uno
```

### HU-4.4 · Lista de proyectos según el rol
**Como** usuario **quiero** ver los proyectos que me corresponden **para** entrar rápido a los que trabajo o sigo.

- **Prioridad:** Must

```gherkin
Escenario: Cliente
  Dado que soy Cliente
  Cuando abro "Proyectos"
  Entonces veo solo los proyectos de mi empresa

Escenario: Trabajador
  Dado que soy Trabajador
  Cuando abro "Proyectos"
  Entonces veo solo los proyectos en los que estoy asignado

Escenario: Director
  Dado que soy Director
  Cuando abro "Proyectos"
  Entonces veo todos los proyectos y puedo filtrarlos por estado, cliente y responsable
```

### HU-4.5 · Seguimiento del proyecto para el cliente
**Como** Cliente **quiero** ver el avance de mi proyecto por hitos **para** saber cómo va sin pedir reuniones.

- **Prioridad:** Must

```gherkin
Escenario: Vista del cliente
  Dado que mi proyecto está "En curso"
  Cuando lo abro
  Entonces veo los hitos con su fecha objetivo, su porcentaje de avance y sus entregables publicados
  Y no veo las tareas internas ni los comentarios internos del equipo

Escenario: Hito atrasado
  Dado que un hito pasó su fecha objetivo sin completarse
  Cuando veo el proyecto
  Entonces el hito aparece marcado como atrasado
```

### HU-4.6 · Cambiar el estado del proyecto
**Como** Supervisor **quiero** pausar, reanudar, cerrar o cancelar un proyecto **para** que su estado refleje la realidad.

- **Prioridad:** Must

```gherkin
Escenario: Cerrar proyecto
  Dado que todos los hitos están completos y todos los entregables aprobados
  Cuando cierro el proyecto
  Entonces pasa a "Cerrado" y se genera el reporte final

Escenario: Cierre con pendientes
  Dado que hay entregables sin aprobar
  Cuando intento cerrar el proyecto
  Entonces el sistema me muestra los pendientes y no lo cierra

Escenario: Cancelar
  Dado que un proyecto está en curso
  Cuando lo cancelo
  Entonces el sistema me exige un motivo y una confirmación que explica que la cancelación no se puede deshacer
  Y avisa al cliente
```

### HU-4.8 · Calendario de hitos
**Como** Director o Supervisor **quiero** ver en un calendario los hitos de todos los proyectos **para** anticipar las semanas con más entregas y detectar atrasos.

- **Prioridad:** Could

```gherkin
Escenario: Vista de calendario
  Dado que hay proyectos en curso con hitos
  Cuando abro el calendario de hitos
  Entonces veo cada hito en su fecha objetivo con el nombre del proyecto
  Y los hitos atrasados aparecen marcados

Escenario: Filtro por responsable
  Dado que soy Director
  Cuando filtro el calendario por un Supervisor
  Entonces solo veo los hitos de los proyectos de ese Supervisor

Escenario: Alcance del Supervisor
  Dado que soy Supervisor
  Cuando abro el calendario
  Entonces por defecto veo los hitos de los proyectos donde soy responsable
```

---

## E5 · Tareas

El trabajo del día a día del equipo, dentro de cada hito.

**Estados de la tarea:** Por hacer → En curso → En revisión → Hecha

### HU-5.1 · Crear y asignar tareas
**Como** Supervisor **quiero** crear tareas dentro de un hito y asignarlas **para** repartir el trabajo.

- **Prioridad:** Must

```gherkin
Escenario: Crear tarea
  Dado que un proyecto tiene el hito "Diseño aprobado"
  Cuando creo la tarea "Maquetar pantalla de login" con prioridad alta y la asigno a Juan
  Entonces la tarea queda "Por hacer" en ese hito y Juan recibe un aviso

Escenario: Asignar solo a miembros del equipo
  Dado que Pedro no está asignado al proyecto
  Cuando intento asignarle una tarea
  Entonces el sistema no lo permite
```

### HU-5.2 · Ver mis tareas
**Como** Trabajador **quiero** ver todas mis tareas de todos mis proyectos **para** organizar mi día.

- **Prioridad:** Must

```gherkin
Escenario: Mis tareas
  Dado que tengo tareas en 2 proyectos
  Cuando abro "Mis tareas"
  Entonces las veo agrupadas por estado y ordenadas por fecha límite
  Y las vencidas aparecen resaltadas
```

### HU-5.3 · Actualizar el estado de una tarea
**Como** Trabajador **quiero** mover mis tareas entre estados **para** informar mi avance.

- **Prioridad:** Must

```gherkin
Escenario: Avanzar tarea
  Dado que tengo una tarea "En curso"
  Cuando la paso a "En revisión" con un comentario de lo que hice y, si quiero, archivos de evidencia
  Entonces el Supervisor recibe un aviso para revisarla
  Y el comentario y la evidencia quedan en la tarea, visibles solo para la agencia

Escenario: Revisión sin comentario
  Dado que tengo una tarea "En curso"
  Cuando intento pasarla a "En revisión" sin comentario
  Entonces el sistema me pide describir lo que hice

Escenario: Solo el Supervisor marca "Hecha"
  Dado que soy Trabajador
  Cuando intento pasar una tarea directamente a "Hecha"
  Entonces el sistema no lo permite
```

### HU-5.4 · Avance calculado del hito
**Como** Supervisor o Cliente **quiero** que el avance de cada hito se calcule a partir de sus tareas **para** no tener que actualizarlo a mano.

- **Prioridad:** Must

```gherkin
Escenario: Cálculo de avance
  Dado que un hito tiene 4 tareas y 3 están "Hechas"
  Cuando veo el hito
  Entonces su avance es 75 %

Escenario: Hito sin tareas
  Dado que un hito no tiene tareas
  Cuando veo el hito
  Entonces su avance es 0 % y aparece como "Sin planificar"
```

---

## E6 · Entregables

Los archivos que la agencia le entrega al cliente, con versiones y doble revisión.

**Estados del entregable:** Borrador → Revisión interna → Publicado al cliente → Aprobado | Cambios solicitados

### HU-6.1 · Subir entregable
**Como** Trabajador **quiero** subir un entregable a un hito **para** que pase a revisión.

- **Prioridad:** Must

```gherkin
Escenario: Subida correcta
  Dado que estoy asignado al proyecto
  Cuando subo un PDF de 5 MB al hito "Diseño aprobado"
  Entonces se crea el entregable en versión 1 y estado "Revisión interna"

Escenario: Tipo de archivo no permitido
  Dado que subo un entregable
  Cuando el archivo es un .exe
  Entonces el sistema lo rechaza e indica los tipos permitidos

Escenario: Archivo demasiado grande
  Dado que subo un entregable
  Cuando el archivo pesa más de 25 MB
  Entonces el sistema lo rechaza e indica el límite

Escenario: Nueva versión
  Dado que un entregable tiene "Cambios solicitados"
  Cuando subo el archivo corregido
  Entonces se crea la versión 2 y las versiones anteriores se conservan
```

### HU-6.2 · Revisión interna
**Como** Supervisor **quiero** revisar los entregables antes de que los vea el cliente **para** cuidar la calidad.

- **Prioridad:** Must

```gherkin
Escenario: Publicar al cliente
  Dado que un entregable está en "Revisión interna"
  Cuando lo apruebo
  Entonces pasa a "Publicado al cliente" y el cliente recibe un aviso

Escenario: Devolver al equipo
  Dado que un entregable está en "Revisión interna"
  Cuando lo devuelvo con un comentario
  Entonces vuelve a "Borrador" y el autor recibe el comentario
```

### HU-6.3 · Aprobación del cliente
**Como** Cliente **quiero** aprobar un entregable o pedir cambios **para** dar mi visto bueno de forma formal.

- **Prioridad:** Must

```gherkin
Escenario: Aprobar
  Dado que un entregable está "Publicado al cliente"
  Cuando lo apruebo
  Entonces pasa a "Aprobado" con mi nombre y la fecha

Escenario: Pedir cambios
  Dado que un entregable está "Publicado al cliente"
  Cuando pido cambios
  Entonces el sistema me exige describir los cambios
  Y el equipo recibe el aviso
```

### HU-6.4 · Descargar entregables
**Como** usuario con acceso al proyecto **quiero** descargar los entregables y sus versiones **para** consultarlos cuando los necesite.

- **Prioridad:** Must

```gherkin
Escenario: Descarga permitida
  Dado que tengo acceso al proyecto
  Cuando descargo un entregable
  Entonces recibo el archivo con su nombre original

Escenario: El cliente no ve borradores
  Dado que soy Cliente
  Cuando reviso los entregables
  Entonces solo veo los que están publicados o aprobados

Escenario: Sin acceso
  Dado que no tengo acceso al proyecto
  Cuando intento descargar un entregable con su enlace directo
  Entonces el sistema me niega el acceso
```

---

## E7 · Historial y auditoría

Saber quién hizo qué y cuándo, sin depender de que alguien lo anote.

### HU-7.1 · Registro automático de cambios
**Como** Director **quiero** que el sistema registre automáticamente los cambios importantes **para** tener trazabilidad.

- **Prioridad:** Must

```gherkin
Escenario: Evento registrado
  Dado que un Supervisor cambia el estado de un proyecto
  Cuando se guarda el cambio
  Entonces queda un registro con el usuario, la fecha, la acción y los valores anterior y nuevo

Escenario: El historial no se puede modificar
  Dado que existe un registro de historial
  Cuando cualquier usuario intenta editarlo o borrarlo
  Entonces el sistema no lo permite
```

### HU-7.2 · Línea de tiempo del proyecto
**Como** Supervisor o Director **quiero** ver la línea de tiempo de un proyecto **para** entender su evolución.

- **Prioridad:** Should

```gherkin
Escenario: Línea de tiempo
  Dado que un proyecto tiene actividad
  Cuando abro su historial
  Entonces veo los eventos del más reciente al más antiguo y puedo filtrarlos por tipo

Escenario: Vista del cliente
  Dado que soy Cliente
  Cuando abro el historial de mi proyecto
  Entonces solo veo los eventos visibles para el cliente: hitos, entregables y cambios de estado
```

### HU-7.3 · Actividad de un usuario
**Como** Director **quiero** ver todo lo que hizo una persona en IGOR **para** auditar su actividad cuando haga falta.

- **Prioridad:** Could

```gherkin
Escenario: Actividad por usuario
  Dado que soy Director
  Cuando abro la actividad de Juan y elijo un rango de fechas
  Entonces veo todos los eventos de historial donde Juan es el actor, del más reciente al más antiguo

Escenario: Solo el Director
  Dado que soy Supervisor
  Cuando intento ver la actividad de otro usuario
  Entonces el sistema me niega el acceso
```

---

## E8 · Reportes y KPI

Métricas calculadas a partir de los datos reales, no digitadas a mano.

### HU-8.1 · Panel del Director
**Como** Director **quiero** un panel con los KPI de la agencia **para** tomar decisiones con datos.

- **Prioridad:** Must

```gherkin
Escenario: KPI visibles
  Dado que soy Director
  Cuando abro el panel
  Entonces veo el tiempo promedio de respuesta a solicitudes, el porcentaje de proyectos a tiempo, el promedio de rondas de revisión por entregable y las tareas abiertas por trabajador

Escenario: Filtro por periodo
  Dado que estoy en el panel
  Cuando elijo el último trimestre
  Entonces todos los KPI se recalculan para ese periodo

Escenario: Sin datos
  Dado que en el periodo elegido no hay proyectos
  Cuando veo el panel
  Entonces cada KPI muestra "Sin datos en este periodo" en lugar de 0

Escenario: Metas por KPI (Could)
  Dado que definí la meta "90 % de proyectos a tiempo"
  Cuando el KPI del periodo es 82 %
  Entonces el indicador se muestra en rojo junto a su meta
  Y cuando alcanza o supera la meta se muestra en verde
```

### HU-8.2 · Panel del Supervisor
**Como** Supervisor **quiero** ver el estado de mis proyectos de un vistazo **para** detectar los riesgos a tiempo.

- **Prioridad:** Should

```gherkin
Escenario: Proyectos en riesgo
  Dado que soy responsable de varios proyectos
  Cuando abro mi panel
  Entonces veo primero los proyectos con hitos atrasados o entregables con muchas rondas de cambios
```

### HU-8.3 · Exportar reporte de proyecto a PDF
**Como** Supervisor o Cliente **quiero** descargar un reporte del proyecto en PDF **para** compartirlo fuera de IGOR.

- **Prioridad:** Must

```gherkin
Escenario: Reporte generado
  Dado que un proyecto tiene hitos y entregables
  Cuando exporto el reporte
  Entonces descargo un PDF con los datos generales, el avance por hito, los entregables y la fecha de generación

Escenario: El reporte del cliente no incluye datos internos
  Dado que soy Cliente
  Cuando exporto el reporte
  Entonces el PDF no incluye tareas internas ni comentarios internos
```

---

## E9 · Notificaciones

Avisar a cada persona cuando algo requiere su atención.

### HU-9.1 · Notificaciones por correo
**Como** usuario **quiero** recibir un correo cuando algo requiere mi acción **para** no tener que entrar a revisar constantemente.

- **Prioridad:** Must

```gherkin
Escenario: Evento que notifica
  Dado que un entregable fue publicado al cliente
  Cuando ocurre el evento
  Entonces el contacto del cliente recibe un correo con el resumen y un enlace directo

Escenario: Falla el envío
  Dado que el servicio de correo no responde
  Cuando se intenta enviar la notificación
  Entonces la acción del usuario no falla y el envío se reintenta más tarde
```

### HU-9.2 · Notificaciones dentro de la aplicación
**Como** usuario **quiero** ver mis notificaciones en IGOR **para** tener todos los avisos en un solo lugar.

- **Prioridad:** Should

```gherkin
Escenario: Notificación nueva
  Dado que recibí 3 notificaciones sin leer
  Cuando entro a IGOR
  Entonces el ícono de notificaciones muestra 3

Escenario: Marcar como leída
  Dado que abro una notificación
  Cuando la leo
  Entonces se marca como leída y me lleva al elemento relacionado
```

### HU-9.3 · Preferencias de notificación
**Como** usuario **quiero** elegir qué notificaciones me llegan por correo **para** no recibir avisos que no me sirven.

- **Prioridad:** Could

```gherkin
Escenario: Desactivar un tipo de aviso
  Dado que no quiero correos de comentarios
  Cuando lo desactivo en mis preferencias
  Entonces dejo de recibir esos correos pero los sigo viendo dentro de la app
```

---

## E10 · Plataforma y calidad

Trabajo técnico que habilita el resto. Son **tareas**, no historias de usuario.

### T-10.1 · Pipeline de CI con Quality Gate
Configurar un GitHub Action que compile, ejecute los tests, mida la cobertura (JaCoCo para el backend y Vitest para el frontend) y envíe el análisis a SonarQube Cloud. Configurar el Quality Gate (cobertura ≥ 90 %, duplicación < 1 %, calificación A, hotspots revisados al 100 %) y bloquear la fusión a `main` si no pasa.

- **Prioridad:** Must

### T-10.2 · Base de datos PostgreSQL con Flyway
Crear el esquema inicial con migraciones Flyway, configurar Spring Data JPA, levantar PostgreSQL local con Docker Compose y preparar un script con datos de ejemplo para desarrollo.

- **Prioridad:** Must

### T-10.3 · Esqueleto de la API REST
Crear la estructura por módulos de la API, el manejo de errores estándar (Problem Details), la documentación con OpenAPI/Swagger y la seguridad base (sesión, CSRF, CORS y control de acceso por rol).

- **Prioridad:** Must

### T-10.4 · Esqueleto del frontend React + TypeScript
Crear el proyecto con Vite, definir el enrutado, el layout por rol, la librería de componentes, el cliente HTTP hacia la API, la configuración de Vitest y la guía de aprendizaje en `aprendizaje/`.

- **Prioridad:** Must

### T-10.5 · Despliegue
Desplegar la API en Render, la base de datos en Neon y el frontend en Vercel, con el reenvío de `/api` hacia Render. Documentar las variables de entorno y el proceso para publicar.

- **Prioridad:** Must

### T-10.6 · Rotar credenciales filtradas y retirar MongoDB
Cambiar las credenciales que quedaron expuestas en el historial de git (MongoDB Atlas, Gmail y Google OAuth), dar de baja el cluster de Mongo y evaluar si se limpia el historial del repositorio.

- **Prioridad:** Must
