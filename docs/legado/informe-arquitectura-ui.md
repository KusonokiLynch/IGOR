---
id: LEGADO-ARQ-UI
tipo: legado
estado: aprobado
actualizado: 2026-12-04
resumen: "Diagramas de paquetes, componentes, despliegue y red del original, más wireframes y diseño web."
relacionados: [docs/legado/README.md]
---

# Informe: diagramas de arquitectura y diseño de interfaz del IGOR original (carpeta `CU/`)

> Alcance: `TRIMESTRE 3/` (paquetes, componentes, vista de despliegue, red), `TRIMESTRE 2/WIREFRAME/` y `TRIMESTRE 4/PROYECTO/Diseño web/`.
> Método: se leyeron las imágenes y, para tener las etiquetas exactas, el XML de los `.drawio` (incluido el archivo de red sin extensión, que también es drawio) y las cadenas de texto del `.bmpr` de Balsamiq.
> Duplicados omitidos: `Copia de Copia de Wireframe 1/2/3.PNG` son idénticos (mismo tamaño en bytes) a `Copia de Wireframe 1/2/3.PNG`.
> Referencia del IGOR nuevo: `docs/01-vision.md`, ADR 0001–0005, `docs/historias/backlog.md` (E1–E10) y los paquetes actuales `com.igor.{analisis, clientes, config, correo, cronograma, documentacion, documentos, proyectos, recursos, shared(.web), usuarios}`.

---

## Contexto común: las piezas no cuentan la misma historia

Antes de revisar cada artefacto conviene ver el problema de fondo: **los diagramas, los wireframes y el sistema construido describen tres sistemas distintos.**

| Tema | Diagramas (T3) | Wireframes (T2) | App construida (T4) |
|------|----------------|-----------------|---------------------|
| Base de datos | MySQL ("MySqlServerManagament") y conector JDBC | — | MongoDB (colecciones `documentacion`, `kpis`, `permisos`, `proyectos`, `recursos`, `tareas`, `tareas_asignadas`, `usuarios`) |
| Roles | Cliente, Trabajador, Supervisor, Director | Cliente (implícito) | `administrador`, `colaborador`, `cliente` |
| Módulos | Pago, Programa, Version, ZonaTrabajo, Recurso, Tarea, Documentos | Proyecto, Avance, Petición, Info | Proyectos, Recursos, Clientes, Documentación, Análisis y Reportes, Peticiones (como "permisos") |
| Cliente móvil | Sí ("UsuarioClienteMovil", "InterfazMovil") | No | No |

**Lección transversal:** un diagrama de arquitectura es útil solo si es *verdadero* (describe lo que existe o lo que se decidió construir) y *consistente* con los demás diagramas. Si cada entregable se dibuja por separado para "cumplir", ninguno sirve para tomar decisiones. En el IGOR nuevo, los diagramas deben vivir en el repo (`docs/`), como código (Mermaid/PlantUML/Structurizr), y revisarse en el mismo PR que cambia la arquitectura.

---

## 1. Diagrama de paquetes (`TRIMESTRE 3/DIAGRAMA DE PAQUETES/`)

Archivos: `Diagrama de Paquetes.png` y `Copia de Diagrama de paquetes.drawio` (mismo contenido).

### 1.1 Qué contiene

- Un marco con la etiqueta `<<model>>` que lo envuelve todo.
- Paquetes:
  - **Proyecto**.
  - Un paquete contenedor **sin nombre** (en el XML tiene el texto de relleno `Text`, que draw.io pone por defecto) con tres subpaquetes: **Pago**, **Programa**, **Version**.
  - **ZonaTrabajo**.
  - Un paquete contenedor **sin nombre** con **Recurso** y **Tarea**.
  - **Documentos**.
  - **Usuario** (el nombre aparece dos veces: en la pestaña y en el cuerpo).
  - **Actores**, con los subpaquetes **Trabajador**, **Director**, **Supervisor** y **Cliente**.
- Un icono de base de datos (cilindro) fuera del marco `<<model>>`.
- Dependencias (flechas punteadas) y sus etiquetas, tal cual están escritas:
  - Base de datos → Usuario: `Acces`
  - Usuario → Actores: `Acces`
  - Actores → Proyecto: `Acces`
  - Actores → [Pago/Programa/Version]: `Import`
  - Proyecto → [Pago/Programa/Version]: `Acces`
  - [Pago/Programa/Version] → ZonaTrabajo: `Acces`
  - ZonaTrabajo → [Recurso/Tarea]: `Acces`
  - Documentos → [Pago/Programa/Version]: `Import`

### 1.2 Errores y por qué importan

1. **Mezcla tres cosas que no son paquetes del mismo nivel: actores, entidades y "zonas" de la interfaz.** Un paquete agrupa elementos de *software* (clases, otros paquetes) que cambian juntos. "Actores" y sus roles no son código: un rol es un *dato* (un valor de `rol` en el usuario) o, a lo sumo, una regla de autorización. Modelarlos como paquetes sugiere que habrá un módulo de código por rol, lo que lleva a duplicar lógica (la pantalla de proyectos del Director, la del Supervisor…).
   *Correcto:* los paquetes son **módulos de negocio** (`acceso`, `clientes`, `solicitudes`, `proyectos`, `tareas`, `entregables`, `historial`, `reportes`, `notificaciones`) más uno `shared`. Los roles aparecen dentro de `acceso` como enumeración y en las reglas de seguridad.

2. **Paquetes sin nombre y texto de relleno ("Text").** Un paquete sin nombre no puede referenciarse ni tener dependencias con significado. Es la señal de que el agrupamiento no estaba pensado: ¿por qué Pago, Programa y Version van juntos? ¿Qué responsabilidad comparten?
   *Regla:* cada paquete responde a "¿qué capacidad del negocio encapsula?" en una frase. Si no se puede, el agrupamiento está mal.

3. **Estereotipos mal escritos y mal usados.** En UML las dependencias entre paquetes se marcan `«import»` (importación pública: los nombres importados quedan visibles para quien importe a su vez) y `«access»` (importación privada). "Acces"/"Import" están mal escritos y, sobre todo, se usaron al azar: no hay criterio de por qué unas son `import` y otras `access`. En la práctica, para un sistema Java casi nunca hace falta esta distinción; basta una **dependencia simple** (`<<use>>` o flecha punteada sin estereotipo) que significa "este paquete usa clases de aquel".

4. **La base de datos depende del dominio (flecha invertida) y está dibujada como icono, no como elemento UML.** La flecha va de la BD a `Usuario`, es decir, "la base de datos usa a Usuario". La dirección de una dependencia indica *quién conoce a quién*: es el código el que depende de la persistencia (o, mejor aún, de una abstracción de ella), nunca al revés. Además, un cilindro no es un elemento de un diagrama de paquetes; la BD es infraestructura y pertenece al diagrama de despliegue o al de contenedores.

5. **No hay capas ni dirección del flujo de dependencias.** No se distingue entre controladores, servicios, repositorios y modelos. El principio clave aquí es la **Regla de Dependencias Acíclicas (ADP)** y la **Regla de Dependencias Estables (SDP)**: las dependencias deben ir de lo que cambia mucho (web, controladores) hacia lo que cambia poco (dominio). En el diagrama, `Actores` (roles) depende de `Proyecto` y de `Pago/Programa/Version`, y `Usuario` depende de `Actores`: el módulo de usuarios, que debería ser de los más estables (todos lo usan), queda acoplado a todo lo demás. No hay ciclos *dibujados*, pero solo porque faltan dependencias reales (¿Tarea no conoce a Usuario? ¿Documentos no conoce a Proyecto?). Un diagrama que omite dependencias reales no permite detectar ciclos.

6. **Entidades que no corresponden al dominio real.** `Pago` no existe en la visión (facturación quedó fuera del MVP) ni en el código construido. `ZonaTrabajo` no se sabe qué es (¿una pantalla? ¿un espacio de equipo?). `Version` está colgada de Pago/Programa, cuando en el IGOR nuevo las versiones son de los **entregables**.

7. **Contradice el código que se construyó.** El código real tiene `cronograma`, `documentacion` **y** `documentos` (dos módulos que se cruzan, como reconoce la visión), `analisis`, `correo`… nada de eso aparece. Y lo que aparece (Pago, ZonaTrabajo, Actores) no está en el código.

### 1.3 Qué se rescata y cómo mejorarlo

- Se rescata la **intención** de agrupar por concepto de negocio (Proyecto, Tarea, Recurso, Documentos), que es exactamente lo que hizo el PR #1 con `com.igor.<modulo>` y lo que confirma el ADR 0001.
- En el IGOR nuevo, el diagrama de paquetes se sustituye por un **diagrama de componentes C4 (nivel 3) de la API**, donde cada componente es un módulo de negocio. Reglas a documentar junto al diagrama:
  - Cada módulo tiene internamente `web` (controlador + DTO), `servicio`, `dominio` (entidades) y `repositorio`; los demás módulos solo pueden usar su **servicio público** (o eventos), nunca su repositorio ni sus entidades JPA.
  - Dependencias permitidas, sin ciclos, por ejemplo: `solicitudes → clientes, acceso`; `proyectos → solicitudes, acceso`; `tareas → proyectos`; `entregables → proyectos`; `historial` y `notificaciones` escuchan eventos de los demás (no al revés); `reportes` solo lee.
  - Hacer cumplir esas reglas con un test de **ArchUnit** o con **Spring Modulith** (`ApplicationModules.verify()`): así el diagrama no se "pudre", porque el build falla si alguien introduce un ciclo.

---

## 2. Diagrama de componentes (`TRIMESTRE 3/DIAGRAMA DE COMPONENTES/`)

Archivos: `Diagrama de Componentes 2.0.png` y `Copia de Diagramas de Componentes.drawio`.

### 2.1 Qué contiene

El lienzo está dividido en **tres franjas horizontales** (sin nombre, pero se leen como presentación / lógica / datos):

**Franja superior (roles y módulos de interfaz)**
- Componentes coloreados por rol: **Clientes** (verde), **Trabajador** (azul), **Supervisor** (rojo), **Director** (amarillo).
- Componente **Login** → círculo **Autenticar**. Los cuatro componentes de rol también se conectan a *Autenticar*.
- Un círculo **sin nombre** al que se conectan los cuatro roles y que a su vez se conecta con: **Recursos**, **Reportes**, **Proyectos**, **Registro Usuario**.
- Debajo de cada componente hay una tira de cuadritos de colores (verde/azul/rojo/amarillo) que indica **qué roles lo pueden usar** (Recursos, Reportes, Proyectos y Registro Usuario: los cuatro).

**Franja media (operaciones)**
- Tres círculos: **CRUD**, **GET**, **SET**.
- Componentes: **ConsultarRecrusos** (sic), **ConsultarPagos**, **ConsultarProyecto**, **ValidarDocumentos**, **ValidarRegistro**, **GestionarProyectos**, **GestionarRoles**, **GestionarPago**, **GestionarProgramas**, **GestionarRecursos**, **ModificarDocumento**, **ReportarEvidencia**, cada uno con su tira de colores de roles (p. ej. *GestionarRoles* solo rojo y amarillo: Supervisor y Director; *ConsultarRecursos* azul, rojo, amarillo).
- Recursos, Reportes, Proyectos y Registro Usuario → **CRUD**; CRUD → casi todos los componentes de operación.
- Consultar* y ValidarDocumentos → **GET**; Gestionar*, ModificarDocumento y ReportarEvidencia → **SET**.
- Autenticar → ValidarRegistro (flecha) → Usuario.

**Franja inferior (entidades)**
- Componentes: **Usuario, Cliente, Proyecto, Programa, Documento, Director, Trabajador, Supervisor, Pago, ZonaTrabajo, Tarea, Recurso, JDBC, Version**.
- GET → Usuario; SET → Usuario, Proyecto, Pago y uno más.
- Otro círculo **sin nombre** en el centro al que se conectan casi todas las entidades (Cliente, Documento, Proyecto, Trabajador, Director, Pago, Supervisor, Version, Tarea, Recurso, JDBC).
- Además: Usuario → Trabajador (flecha), Cliente–Documento, Cliente–Tarea, Proyecto–Tarea, Proyecto–ZonaTrabajo, Proyecto–Programa, Programa–Version (×2), Programa–Director, Trabajador–Tarea, Trabajador–ZonaTrabajo, Documento–ZonaTrabajo, Tarea–Recurso.
- **JDBC** → cilindro de base de datos.

Ninguna conexión tiene etiqueta, ni protocolo, ni dirección (salvo las dos flechas mencionadas).

### 2.2 Errores y por qué importan

1. **Las "interfaces" son círculos sueltos, sin nombre y conectados con líneas simples.** En UML un componente **ofrece** interfaces (notación "piruleta" ○—) y **requiere** interfaces (notación "socket" ◡—); el ensamble se dibuja encajando una en otra, o con una dependencia punteada hacia la interfaz. Aquí los círculos son "hubs" que unen todo con todo: no se sabe quién ofrece y quién consume. *Por qué importa:* la interfaz es el **contrato**; es lo que permite cambiar la implementación sin romper a quien la usa. Sin contratos, no hay arquitectura, solo un grafo.

2. **"CRUD", "GET" y "SET" no son interfaces, son verbos técnicos.** Una interfaz se nombra por su capacidad de negocio (`GestionSolicitudes`, `ConsultaProyectos`) o, en una API REST, por su recurso (`/api/proyectos`). Agrupar "todo lo que lee" en GET y "todo lo que escribe" en SET es una partición técnica que corta transversalmente a todos los módulos: cualquier cambio en Proyectos toca GET, SET y CRUD a la vez. Es el antipatrón de **cohesión por tipo de operación en lugar de cohesión funcional**.

3. **Los componentes de la franja media son casos de uso, no componentes.** "ConsultarPagos", "ValidarDocumentos", "ReportarEvidencia" son *acciones* (verbos). Un componente es una unidad desplegable/reemplazable con responsabilidad propia (sustantivo: `ModuloEntregables`). Lo que se hizo fue copiar el diagrama de casos de uso con otra notación.

4. **Roles dibujados como componentes (y otra vez como entidades).** *Trabajador, Supervisor, Director* aparecen **tres veces** cada uno: como componente de interfaz, como color de permiso y como entidad de datos. Un rol no es un componente. Este error es el mismo del diagrama de paquetes y llevó, en el código, a una explosión de plantillas por rol.

5. **Permisos codificados con colores.** Usar colores como única forma de transmitir información es frágil (no tiene leyenda, no se imprime bien, no es accesible). Además, *autorización* es una preocupación transversal que pertenece a una **matriz de permisos** (rol × acción) en un documento aparte, no a cada caja.

6. **Entidades como componentes y la franja inferior como "telaraña".** Las entidades (Usuario, Proyecto, Tarea…) son clases del modelo de dominio: van en el **modelo de clases o ER**, no en un diagrama de componentes. Al conectarlas todas a un círculo central sin nombre, se pierde toda la información de relaciones y cardinalidad (¿Proyecto 1..* Tarea?).

7. **Tecnología inconsistente y sin etiqueta.** Aparece **JDBC** (driver de bases relacionales) cuando el sistema construido usaba MongoDB. Ninguna línea dice protocolo, formato ni dirección.

8. **Falta lo que de verdad hay que mostrar:** el navegador, el servidor web/API, la base de datos como sistema externo, el servicio de correo (el código tiene `correo`), y la sesión (Spring Session en Mongo). Es decir, faltan los **límites** del sistema.

9. **Acoplamiento total.** Casi todo se conecta con todo. Un buen diagrama de componentes muestra **pocas** dependencias, cada una justificada. Si el diagrama es una telaraña, el diseño también lo es (o el diagrama no sirve para entenderlo).

### 2.3 Qué se rescata y cómo mejorarlo

- **Se rescata la matriz de permisos implícita** en las tiras de color. Vale la pena extraerla a una tabla rol × capacidad y contrastarla con la visión (p. ej. el Cliente *no* ve tareas internas; solo el Director aprueba proyectos y crea cuentas). Esa tabla alimenta directamente la configuración de Spring Security (`@PreAuthorize`) y las rutas protegidas del frontend.
- **Se rescata la idea de tres niveles** (interfaz, lógica, datos), pero expresada correctamente:
  - **C4 nivel 2 (contenedores):** SPA React (Vercel) → API REST Spring Boot (Render) → PostgreSQL (Neon); API → proveedor de correo.
  - **C4 nivel 3 (componentes de la API):** un componente por módulo de negocio, cada uno con su interfaz pública (controlador REST hacia fuera, servicio hacia los demás módulos) y sin "hub" central. Componentes transversales: `SecurityConfig`/filtro de sesión, `GlobalExceptionHandler`, publicador de eventos de dominio (consumido por `historial` y `notificaciones`).
- Las acciones de la franja media (ConsultarProyecto, GestionarRecursos, ValidarDocumentos…) no se tiran: son **candidatas a endpoints** y a historias de usuario. Por ejemplo `ValidarDocumentos` → revisión interna de un entregable (E6); `ReportarEvidencia` → subir versión de entregable; `GestionarRoles` → HU-1.6 Administrar usuarios.
- Se descartan: Pago, Programa (como entidad propia), ZonaTrabajo, JDBC como componente.

---

## 3. Vista de despliegue (`TRIMESTRE 3/VISTA DEPLIEGUE/`)

Archivos: `Diagrama de Vista.png` y `Copia de Diagrama de Vista.drawio`.

### 3.1 Qué contiene

- Nodo `<<Servidor>> Base de datos` con el artefacto `<<artifact>> MySqlServerManagament`.
- Nodo `<<Servidor Web>>` con el artefacto `<<artifact>> Sitio web`.
- Nodo `<<Navegador>>` con el artefacto `<<artifact>> HTML5`.
- Nodo `<<Usuario>>` que contiene dos nodos `<<UsuarioClienteMovil>>` (ambos con el mismo estereotipo, uno debería ser de escritorio):
  - el primero con `<<artifact>> Buscador` e `<<artifact>> Interfaz`;
  - el segundo con `<<artifact>> InterfazMovil` y `<<artifact>> Buscador`.
- Conexiones: Base de datos — Servidor Web (línea), Servidor Web — Navegador (línea), Navegador → Usuario (flecha). **Ninguna conexión tiene protocolo.**

### 3.2 Errores y por qué importan

1. **Las rutas de comunicación no dicen protocolo.** Lo más importante de un diagrama de despliegue es *cómo* se comunican los nodos: `HTTPS/JSON`, `JDBC sobre TLS :5432`, `SMTP`. Sin eso no se puede razonar sobre seguridad (¿va cifrado?), puertos, firewalls, CORS o latencia.

2. **El usuario no es un nodo, y el navegador está fuera del dispositivo.** Un nodo es un recurso computacional (dispositivo o entorno de ejecución). El "Usuario" es un actor. Lo correcto es `<<device>> PC / Móvil` que **contiene** `<<executionEnvironment>> Navegador`, el cual ejecuta el artefacto de la SPA. Aquí el navegador está separado del dispositivo y la flecha Navegador → Usuario no tiene sentido técnico.

3. **"Buscador", "Interfaz", "HTML5" no son artefactos.** Un artefacto es un archivo físico que se despliega: `igor-api.jar`, imagen Docker `igor-api:1.2.0`, `dist/` (bundle JS/CSS de la SPA), `V1__init.sql`. "HTML5" es un estándar; "Buscador" (probablemente *navegador*, en traducción literal de *browser*) es software del usuario, no algo que IGOR despliega.

4. **"MySqlServerManagament" es la herramienta de administración, no la base.** Además, mal escrito, y contradictorio con el sistema real (MongoDB Atlas). El artefacto correcto sería el esquema/BD (`igor` en PostgreSQL 16) dentro de un nodo `<<executionEnvironment>> PostgreSQL`.

5. **No muestra el entorno real de ejecución.** No aparece Render (PaaS), ni Docker, ni MongoDB Atlas (servicio gestionado en otra cuenta, que fue uno de los motivos del ADR 0003), ni el servicio de correo. Es una vista genérica de "cliente-servidor" que vale para cualquier sistema y por tanto no informa nada de este.

6. **Cliente móvil inexistente.** Se dibuja una "InterfazMovil" que nunca existió y que la visión deja explícitamente fuera del MVP. Un diagrama de despliegue debe describir lo que se despliega, no aspiraciones.

7. **Estereotipos sin significado UML estándar.** `<<Servidor Web>>`, `<<Usuario>>` son inventados; UML define `<<device>>`, `<<executionEnvironment>>` y `<<artifact>>`, y se usan de forma anidada (device ⊃ execution environment ⊃ artifact). La relación artefacto → componente se marca con `<<manifest>>`.

### 3.3 Qué se rescata y cómo mejorarlo

- Se rescata solo la estructura de tres nodos (cliente, servidor de aplicación, base de datos), que coincide con el ADR 0004.
- La versión correcta para el IGOR nuevo (ver el borrador Mermaid al final) debe mostrar: dispositivo del usuario con navegador ejecutando la SPA; **Vercel** (CDN, artefacto `dist/`, regla de *rewrite* `/api/*` → Render); **Render** (servicio web Docker con `igor-api.jar`, variables de entorno con los secretos); **Neon** (PostgreSQL, conexión JDBC con TLS `sslmode=require`); proveedor de **correo** (SMTP/API); y, como contexto, **GitHub Actions → SonarQube Cloud** (calidad) y los *deploy hooks*. Cada línea con su protocolo. También conviene anotar las restricciones del ADR 0004: la API de Render se duerme (30–60 s en la primera petición) y en el frontend no va ningún secreto.

---

## 4. Diagrama de red (`TRIMESTRE 3/DIAGRAMA DE RED/`)

Archivos: `Copia de Copia de Diagrama de Red.jpg` y `Copia de Diagrama de Red` (sin extensión: es XML de draw.io con el mismo contenido).

### 4.1 Qué contiene

- **Internet** (nube) → **Firewall** → **Enrutador** (UTM) → **Switch** (Layer 2) → **Firewall** → **Servidores Internos** y **Servidores Externos** (ambos con icono "DB").
- Enrutador (UTM) → **Ethernet** (un chasis tipo *blade*) → otro **Enrutador** (UTM) → **Switch** (Layer 2) → **Impresora**, **Usuario 1**, **Usuario 2**, **Usuario 3** (PC con Windows).
- No hay direcciones IP, VLAN, segmentos (DMZ/LAN), puertos, ni anchos de banda. No aparece ningún elemento de IGOR (ni la aplicación, ni el servidor web, ni la BD con su nombre).

### 4.2 Errores y por qué importan

1. **Es irrelevante para un sistema desplegado en PaaS.** IGOR corría en Render y Mongo Atlas, y el nuevo correrá en Render, Neon y Vercel. La red física (switches, routers, firewalls, impresoras) la administra el proveedor y el equipo **no tiene control** sobre ella. Dibujarla es documentar algo que no se puede ni verificar ni cambiar. La pregunta de arquitectura correcta no es "¿qué switch hay?", sino "¿qué tráfico entra, por qué puerto, cifrado con qué, y quién puede hablar con quién?".
2. **Aun como diagrama de red de una oficina, está incompleto**: sin direccionamiento, sin zonas de seguridad (la BD debería estar en una red privada, no detrás del mismo switch que da a Internet), sin explicar por qué hay dos firewalls y dos routers en serie ni qué es "Servidores Externos" dentro de la red interna. La impresora no tiene relación con el sistema.
3. **"Ethernet" no es un dispositivo**, es una tecnología de enlace; el icono es un chasis de servidores.

### 4.3 Qué se rescata y cómo mejorarlo

- Nada del contenido. **Lo que sí se rescata es la preocupación por la seguridad perimetral**, que en un PaaS se expresa así (y debería ir como notas en el diagrama de despliegue o en `docs/04-arquitectura.md`):
  - Todo el tráfico público entra por HTTPS (TLS lo terminan Vercel y Render).
  - El navegador solo habla con el dominio de Vercel; Vercel reenvía `/api/*` a Render (mismo origen: sin CORS y con cookie `HttpOnly; Secure; SameSite`).
  - Neon solo acepta conexiones TLS con credenciales que viven en variables de entorno de Render (nunca en el repo ni en el frontend). Opcional: restringir IP si el plan lo permite.
  - Secretos gestionados por la plataforma; rotación si se filtran (como ocurrió con los datos de Mongo del proyecto viejo).

---

## 5. Wireframes (`TRIMESTRE 2/WIREFRAME/`)

Archivos únicos: `Copia de Wireframe 1.PNG`, `Copia de Wireframe 2.PNG`, `Copia de Wireframe 3.PNG` y `Copia de Wireframe.bmpr` (proyecto Balsamiq "New Project 1" con tres pantallas: "New Wireframe 1", "…copy" y "…copy 2"; se extrajeron sus textos y coinciden con los PNG: **no hay más pantallas**, la pestaña "Info" nunca se diseñó).

### 5.1 Qué contiene

Las tres pantallas comparten un marco de navegador con título **IGOR**, pestañas **Proyecto · Avance · Petición · Info**, un icono de ayuda (?) arriba a la izquierda, un recuadro de imagen/logo arriba a la derecha y un pequeño selector de fecha en la barra.

**Wireframe 1 – PROYECTO** (pestaña Proyecto)
- Desplegable **Serial del proyecto**.
- Etiqueta-botón **Seleccionar Fecha de Inicio** + campo `DD /MM /AAAA` + icono calendario.
- Panel **Información acerca del proyecto…**: Nombre del cliente, Fecha de Inicio, Nombre del Proyecto, Estado, Encargado del Proyecto.
- Enlace **Ver Avances del Proyecto >**.

**Wireframe 2 – Avances del Proyecto** (pestaña Avance)
- Etiqueta **Nombre Cliente** + logo.
- Panel **Información acerca del proyecto…** con una lista acordeón de entradas **"-Actualización del DD//MM//AAAA…"** (12 filas); la primera expandida: **"PARCHE #1 — El día… se realizaron cambios a petición del cliente…, aprobado por el supervisor…, en donde se evidencia el antes y después del cambio."**

**Wireframe 3 – PETICIONES** (pestaña Petición)
- Desplegable **Serial del proyecto**, **Seleccionar Fecha de Inicio** + fecha.
- Avatar + icono teléfono + **Contactar con un supervisor >**.
- Panel **Asunto de la petición**: los mismos cinco datos del proyecto + "PETICIÓN DEL CLIENTE…".
- Enlace **Enviar petición para entrar a revisión >**.

### 5.2 Errores de diseño (UX) y por qué importan

1. **El cliente identifica el proyecto por "serial" en un desplegable.** El usuario piensa en nombres, no en códigos. Además obliga a elegir proyecto en cada pestaña (no hay contexto persistente). *Mejor:* una lista "Mis proyectos" con tarjetas, y dentro del proyecto, pestañas.
2. **"Seleccionar Fecha de Inicio" sin propósito claro.** ¿Es un filtro? ¿Se está editando la fecha de inicio del proyecto? En una vista de cliente, editar fechas no corresponde; como filtro, falta decirlo.
3. **El formulario de petición no tiene campos para escribir la petición.** El panel muestra "PETICIÓN DEL CLIENTE…" como texto de solo lectura; no hay campo de asunto, descripción, prioridad ni adjuntos, y la acción principal ("Enviar petición para entrar a revisión") es un enlace de texto, no un botón. Además, la petición está atada a un proyecto existente, pero en la visión nueva **una solicitud puede originar un proyecto** (aún no existe).
4. **Botones como etiquetas y enlaces como acciones.** "Seleccionar Fecha de Inicio" parece botón y es una etiqueta; "Enviar petición" parece enlace y es la acción primaria. Jerarquía visual invertida.
5. **No hay estados**: vacío (sin proyectos), cargando, error, éxito tras enviar. En el IGOR nuevo esto es obligatorio (ADR 0004: la API puede tardar 30–60 s en despertar).
6. **Navegación por pestañas de nivel superior sin contexto de rol ni de usuario.** No hay identificación de quién está conectado ni cierre de sesión; la pestaña "Info" no se diseñó.
7. **Lista de avances sin estructura.** "Actualización del DD/MM/AAAA" repetido doce veces no dice *qué* cambió; un historial útil muestra autor, tipo de evento, estado anterior → nuevo, y enlaza al entregable.

### 5.3 Qué se rescata para el frontend React

- **El enfoque "portal del cliente"**, que la visión declara como el diferencial del producto. Los wireframes son, de hecho, las únicas pantallas pensadas desde el cliente.
- **Ficha del proyecto con datos clave** (cliente, fechas, estado, responsable) → componente `ProyectoResumen` en la vista de detalle; agregar **% de avance y próximos hitos** (lo que el cliente sí puede ver según la visión).
- **Línea de tiempo de avances con "antes y después" y aprobación del supervisor** → se convierte en la vista de **historial + entregables** (E6/E7): cada entrada = evento auditado; cuando hay entregable, botones **Aprobar / Pedir cambios** para el cliente (ciclo de revisión, KPI "rondas de cambios").
- **"Contactar con un supervisor"** → mostrar el responsable del proyecto con su correo; los comentarios en solicitudes/entregables cubren la conversación (chat en tiempo real está fuera del MVP).
- **"Enviar petición para entrar a revisión"** → flujo de **Nueva solicitud** (E3) con asunto, descripción, prioridad y adjuntos, que queda en estado "Enviada" y luego "En evaluación".

---

## 6. Pantallas de la app construida (`TRIMESTRE 4/PROYECTO/Diseño web/`)

### 6.1 Qué contiene cada captura

| Archivo | Pantalla | Campos y acciones |
|---------|----------|-------------------|
| `loginfuncional.png` | **Inicio de sesión** (página pública) | Barra superior: logo IGOR, enlaces *Acerca De Nosotros, Misión, Visión, Valores*, botón **Iniciar Sesión**. Tarjeta "Iniciar Sesion" con **Usuario** (texto; se ve el nombre de una cuenta) y **Contraseña**, botón **Iniciar Sesion**. Pie con correo y teléfono de contacto y redes sociales. Fondo de imagen *bokeh* morado/azul. **Contiene datos de contacto reales (correo y teléfono): datos sensibles, no se copian.** |
| `loginfuncionalbasededatos.png` | Documento de usuario en MongoDB | Campos `_id, nombre_completo, usuario, contrasena, rol, correo, no_documento, telefono, direccion, fecha_registro`. **Contiene datos sensibles** (datos personales de una persona real y la contraseña **en texto plano**). |
| `interfazasdasd.png` | **Panel principal** (rol administrador) | Barra: logo, botón **Usuario (Administrador)**, *Contactanos*, **Cerrar Sesion**. Menú lateral "Menu Principal": *Gestion de Proyectos, Gestion de Recursos, Gestion de Clientes, Documentación, Analisis y Reportes*. Tarjeta "Bienvenido al IGOR" con lista de acciones posibles y un bloque "Sugerencia" de texto estático. |
| `CRUD Crear.png` | **Registrar nuevo proyecto** | *Nombre del proyecto, Serial del proyecto, Programa* (texto libre), *Asignar actores al proyecto* (lista de selección múltiple nativa con usuarios y su rol entre paréntesis). Botones **Crear proyecto**, **Volver**. Barra: *Contactanos*, **Salir**. |
| `CRUD Leer.png` | **Filtrar proyectos** (listado) | Filtros *Nombre del Proyecto, Serial, Usuario Asignado*; botones **Filtrar**, **Volver**. Tabla: *Nombre, Serial, Programa, Actores, Fecha de creación, Acciones (Editar)*. |
| `CRUD Editar y eliminar.png` | **Editar proyecto** | *Nombre, Serial, Programa, Actores asignados* (selección múltiple). Botones **Guardar Cambios**, separador, **Eliminar Proyecto** (rojo), **Volver**. |
| `peticionFrame2.png` | **Solicitud de Petición** | Desplegable **Usuario** (con un usuario de rol "colaborador"), área de texto **Motivo del permiso**, botones **Enviar solicitud**, **Volver**. Pie con contacto (mismos datos sensibles). |
| `genera reporte kpi.png` | **Generar KPI por Trabajador y Proyecto** | Desplegables *Trabajador* y *Proyecto*, botón **Generar KPI**; resultado: *Usuario, Proyecto, Tareas completadas, Tareas pendientes, Puntualidad (%)*; campo numérico **Calificación (1-5)**; botones **Guardar KPI**, **Volver**. |
| `base mongo cap1.png` | MongoDB Compass, BD `IGOR` | Colecciones: `documentacion` (7 docs), `kpis` (1), `permisos` (2), `proyectos` (1), `recursos` (2), `tareas` (3), `tareas_asignadas` (1), `usuarios` (4). |
| `base usuarios mongo.png` | Documentos de `usuarios` | Campos `_id, usuario, contrasena, rol, fecha_registro, proyectos_asignados (Array)`. Roles: `administrador`, `colaborador`, `cliente`. **Contiene datos sensibles** (contraseñas en texto plano, aunque sean de prueba). |

### 6.2 Errores (de arquitectura, seguridad y UX) y por qué importan

**Seguridad y datos (los más graves)**
1. **Contraseñas en texto plano** en la base. Cualquier acceso a la BD (o una captura como esta) expone todas las cuentas, y como la gente reutiliza contraseñas, también otras cuentas suyas. *Correcto:* almacenar solo un hash lento con sal (`BCryptPasswordEncoder` o Argon2 de Spring Security) y nunca devolver ese campo en ningún DTO.
2. **Credenciales triviales (usuario = contraseña).** Sin política de contraseñas. La HU-1.2 ya exige mínimo 10 caracteres.
3. **Datos personales reales en capturas de documentación** (y en la BD de otra persona). Además de la privacidad, muestra que no había separación entre datos de prueba y datos reales: el IGOR nuevo arranca sin datos y con un script de datos ficticios (ADR 0003).
4. **El login usa "Usuario" y no correo.** El nuevo diseño identifica por correo (necesario para invitación, activación y recuperación de contraseña).

**Modelo de dominio**
5. **Roles inconsistentes con el diseño** (`administrador/colaborador/cliente` frente a Director/Supervisor/Trabajador/Cliente): el diseño y la implementación se divorciaron. En el nuevo, el rol es un `enum` con exactamente los cuatro roles y una matriz de permisos.
6. **"Petición" implementada como "permiso".** La pantalla dice "Solicitud de Petición" pero el campo es "Motivo del permiso" y la colección se llama `permisos`, y el formulario elige un *usuario* (no un proyecto ni un cliente). Mezcla dos conceptos (solicitud de un cliente vs. permiso laboral de un colaborador). Es el típico síntoma de no tener un **lenguaje ubicuo** (DDD): el mismo concepto debe llamarse igual en la conversación, en la UI, en el código y en la BD. En el nuevo: **Solicitud** (E3), con estados.
7. **Relaciones duplicadas y sin integridad.** `usuarios.proyectos_asignados` (array) + `proyectos.actores` + `tareas_asignadas` guardan la misma relación en tres sitios; nada garantiza que coincidan. En PostgreSQL: tabla `proyecto_miembro(proyecto_id, usuario_id, rol_en_proyecto)` con FK y `UNIQUE`.
8. **"Programa" como texto libre** ("rrhh"): sin catálogo ni validación. Y **serial** introducido a mano sin regla de unicidad visible.
9. **KPI parcialmente manual.** La pantalla calcula tareas completadas/pendientes y puntualidad (bien), pero pide una **calificación 1–5 a mano** y un botón "Guardar KPI" que persiste un valor derivado (colección `kpis`). Un KPI guardado se vuelve viejo en cuanto cambian los datos. La visión nueva lo corrige: KPI **calculados** con consultas (`GROUP BY`) en el momento, no almacenados.

**UX / interfaz**
10. **Cada pantalla es un formulario aislado con "Volver"**; no hay navegación persistente (el menú lateral solo aparece en el panel), ni migas de pan, ni indicación de dónde está el usuario.
11. **Panel de inicio sin datos**: "Bienvenido" + texto estático de sugerencias. Un panel debe mostrar trabajo pendiente del rol (solicitudes por evaluar, tareas vencidas, entregables por revisar).
12. **Listado y filtros**: filtros que ocupan más que la tabla; sin paginación, ordenación ni búsqueda instantánea; fechas en formato técnico; la columna "Actores" mezcla clientes con personal interno.
13. **Selección múltiple nativa (`<select multiple>`)**: requiere Ctrl+clic, poco descubrible y no accesible en móvil. Mejor: *autocomplete* con chips, filtrado por rol.
14. **Eliminar sin confirmación visible** y eliminación física de un proyecto. En el nuevo: confirmación en diálogo y, para entidades con historial, *borrado lógico* o estado "Cancelado".
15. **Inconsistencias visuales**: tres estilos de botón distintos (con borde, sin borde, tamaños diferentes), "Salir" vs "Cerrar Sesion", tildes faltantes ("Sesion", "Gestion", "Analisis", "Calificacion"), "Contactanos" que lleva fuera del flujo de trabajo, fondo de imagen de alto contraste variable que compromete legibilidad (contraste WCAG) y es pesado.
16. **Login dentro de una landing de marketing** (Misión, Visión, Valores). Para una herramienta interna B2B, el login debe ser la entrada directa; la información institucional sobra.
17. **Validación y mensajes de error no visibles** en ninguna captura (campos obligatorios, errores del servidor).

### 6.3 Qué se rescata para el frontend React

- **Estructura de "shell" de aplicación**: barra superior (logo, usuario/rol, cerrar sesión) + **menú lateral** con módulos. Se conserva como `AppLayout` con un menú **generado según el rol** (cada rol ve solo sus módulos).
- **Patrón listado → detalle → formulario** de proyectos: tabla con acción "Editar", formulario de alta/edición compartido (un único componente `ProyectoForm` para crear y editar, clave para el umbral de duplicación < 1 % del ADR 0005).
- **Cálculo de KPI a partir de tareas** (completadas, pendientes, puntualidad): idea válida; se mueve a **Reportes** (E8) con KPI calculados y gráficos, y se elimina la calificación manual (o se convierte en una evaluación explícita aparte, si el negocio la pide).
- **Identidad visual**: el logo y la paleta azul pueden mantenerse como color primario del tema (MUI/Mantine), quitando el fondo bokeh en las pantallas de trabajo.

### 6.4 Pantallas que necesita el Sprint 0 (E1: HU-1.1 a HU-1.5)

| Pantalla | Ruta sugerida | Quién | Contenido mínimo | Estados que debe cubrir |
|----------|---------------|-------|------------------|-------------------------|
| **Iniciar sesión** | `/login` | Público | Correo, contraseña (con mostrar/ocultar), botón primario, enlace "¿Olvidaste tu contraseña?". Sin landing de marketing. | Credenciales inválidas (mensaje genérico, sin revelar si el correo existe); cuenta pendiente de activación; bloqueo por intentos; **API despertando** ("Conectando con el servidor…", ADR 0004). |
| **Activar cuenta** | `/activar?token=…` | Invitado | Nombre y correo (solo lectura), nueva contraseña + confirmación, indicador de política (≥ 10 caracteres). | Token vencido (> 72 h) con botón "Pedir nuevo enlace"; token ya usado; éxito → redirige a login. |
| **Recuperar contraseña** (2 pantallas) | `/recuperar` y `/restablecer?token=…` | Público | 1) Correo → "Si el correo existe, te enviamos un enlace" (mensaje neutro). 2) Nueva contraseña + confirmación. | Token vencido/usado; éxito → login. |
| **Crear cuenta** (Director) | `/usuarios/nuevo` (dentro del panel) | Director | Nombre, correo, rol (Cliente, Trabajador, Supervisor, Director); si es Cliente, empresa cliente. Botón "Crear y enviar invitación". | Correo duplicado (enlace a la cuenta existente); validación por campo; acceso denegado si no es Director (403 → pantalla "Sin permiso"). |
| **Panel de inicio por rol** | `/` | Autenticado | `AppLayout` (barra + menú por rol). Contenido distinto por rol: **Cliente** → mis proyectos con % de avance y entregables por revisar; **Trabajador** → mis tareas abiertas/vencidas; **Supervisor** → solicitudes por evaluar y entregables por revisar; **Director** → proyectos por aprobar, KPI resumidos, accesos a Usuarios. En Sprint 0 basta con tarjetas vacías con su estado "Aún no hay datos". | Carga, vacío, error; sesión expirada → login. |
| Transversales | `/403`, `/404` | — | Página sin permiso y no encontrada. | — |

---

## Lecciones de arquitectura que deja el proyecto viejo

Ordenadas de mayor a menor impacto, para guiar el plan de aprendizaje:

1. **Consistencia y trazabilidad (la arquitectura es una, no un dibujo por entregable):** diagramas, código y UI deben describir el mismo sistema; si cambia la arquitectura, cambia el diagrama en el mismo PR (*docs as code*, ADR).
2. **Modularidad por capacidades de negocio (alta cohesión, bajo acoplamiento):** se agrupa por lo que cambia junto (Solicitudes, Proyectos…), no por tipo técnico (CRUD/GET/SET) ni por rol de usuario.
3. **Interfaces como contratos:** un componente se define por lo que ofrece y lo que requiere; en una API REST, el contrato es OpenAPI y los DTO, nunca las entidades internas.
4. **Dirección de dependencias y ausencia de ciclos (ADP/SDP):** las dependencias van hacia lo estable; se verifican automáticamente (ArchUnit / Spring Modulith), no se confían a un dibujo.
5. **Seguridad desde el diseño:** contraseñas con hash (BCrypt/Argon2), secretos fuera del código, datos personales fuera de capturas y repositorios, autorización centralizada en una matriz rol × acción.
6. **Lenguaje ubicuo (DDD):** un concepto, un nombre en todas partes ("Solicitud", no petición/permiso); los roles son los mismos en el diseño, el código y la BD.
7. **Integridad de datos en la base, no en la aplicación:** relaciones con FK y `UNIQUE` en vez de arrays duplicados en tres colecciones; elegir el modelo de datos según la forma del dominio (relacional aquí).
8. **Datos derivados se calculan, no se guardan:** KPI desde consultas; guardar valores derivados genera inconsistencias.
9. **Notación correcta con propósito (UML/C4):** cada diagrama responde una pregunta concreta (¿qué contenedores hay?, ¿dónde se ejecutan?, ¿cómo fluye el login?); estereotipos estándar, protocolos en cada conexión, sin elementos que no aportan.
10. **Documentar lo que se controla:** en PaaS, el diagrama de red física no aplica; lo que importa son límites de confianza, protocolos, TLS y configuración (variables de entorno).
11. **No diseñar aspiraciones como si fueran hechos:** móvil, pagos, "zona de trabajo" aparecían en diagramas sin estar en el alcance; el diagrama debe reflejar el MVP decidido.
12. **UX centrada en tareas y estados:** el panel muestra trabajo pendiente, cada pantalla contempla vacío/cargando/error/éxito, y se reutilizan componentes (un formulario para crear y editar).

---

## Diagramas que debería tener el IGOR nuevo

| # | Diagrama | Pregunta que responde | Dónde | Cuándo |
|---|----------|----------------------|-------|--------|
| 1 | **C4 nivel 1 – Contexto** | ¿Quién usa IGOR y con qué sistemas externos habla? (4 roles, servicio de correo) | `docs/04-arquitectura.md` | Sprint 0 |
| 2 | **C4 nivel 2 – Contenedores** | ¿Qué aplicaciones/BD hay y cómo se comunican? | `docs/04-arquitectura.md` | Sprint 0 |
| 3 | **C4 nivel 3 – Componentes de la API** | ¿Qué módulos tiene el backend y cuáles dependen de cuáles? (verificado con ArchUnit/Modulith) | `docs/04-arquitectura.md` | Sprint 0, se actualiza con cada módulo |
| 4 | **Despliegue** | ¿Dónde se ejecuta cada artefacto y con qué protocolos? | `docs/04-arquitectura.md` | Sprint 0 |
| 5 | **Secuencia: invitación → activación → login → panel** (y recuperar contraseña) | ¿Cómo fluyen peticiones, sesión/cookie, token de activación y correo? | `docs/` junto a E1 | Sprint 0 |
| 6 | **Entidad-relación (ER)** | Tablas, claves y cardinalidades (usuario, cliente, solicitud, proyecto, hito, tarea, entregable, versión, historial) | Generado de las migraciones Flyway | Por módulo |
| 7 | **Diagrama de estados** de Solicitud y de Entregable | Estados permitidos y quién dispara cada transición | `docs/` junto a E3 y E6 | Sprint de E3/E6 |
| 8 | **Mapa de navegación / flujo de pantallas por rol** | Qué pantallas ve cada rol y cómo se llega | `docs/` (frontend) | Sprint 0 |

Matriz de permisos rol × acción (tabla, no diagrama) como complemento obligatorio de 3 y 8.

### Borrador Mermaid: C4 nivel 2 (contenedores)

```mermaid
flowchart TB
    cliente["Cliente<br/>[Persona]<br/>Contacto de la empresa cliente"]
    interno["Trabajador / Supervisor / Director<br/>[Persona]<br/>Equipo de la empresa de software"]

    subgraph igor["IGOR [Sistema]"]
        spa["SPA IGOR<br/>[Contenedor: React + TypeScript + Vite]<br/>Interfaz por rol; servida como archivos estáticos"]
        api["API IGOR<br/>[Contenedor: Spring Boot, Java]<br/>REST/JSON por módulos de negocio;<br/>autenticación, reglas, KPI, PDF"]
        db[("Base de datos<br/>[Contenedor: PostgreSQL]<br/>Usuarios, clientes, solicitudes, proyectos,<br/>tareas, entregables, historial, sesiones")]
        files["Almacén de archivos de entregables<br/>[Contenedor: por decidir]"]
    end

    mail["Servicio de correo<br/>[Sistema externo: SMTP / API]<br/>Invitaciones, recuperación, notificaciones"]

    cliente -->|"Usa (HTTPS)"| spa
    interno -->|"Usa (HTTPS)"| spa
    spa -->|"Llama /api/* (HTTPS, JSON, cookie de sesión)"| api
    api -->|"Lee y escribe (JDBC sobre TLS, JPA + Flyway)"| db
    api -->|"Guarda y entrega archivos"| files
    api -->|"Envía correos (SMTP/TLS o HTTPS)"| mail
    mail -.->|"Enlaces de activación y avisos"| cliente
    mail -.->|"Enlaces de activación y avisos"| interno
```

> Nota: el almacén de archivos queda "por decidir" porque el sistema de archivos de un servicio gratuito de Render es efímero (se borra en cada despliegue); hay que elegir antes de E6 (p. ej. guardar en la BD con límite de tamaño o un servicio de objetos compatible con S3). Conviene registrarlo como ADR.

### Borrador Mermaid: vista de despliegue

```mermaid
flowchart LR
    subgraph dev["«device» PC o móvil del usuario"]
        subgraph browser["«executionEnvironment» Navegador web"]
            spaRt["«artifact» Bundle SPA (JS/CSS/HTML)"]
        end
    end

    subgraph vercel["«node» Vercel (CDN + edge)"]
        dist["«artifact» frontend/dist<br/>(build de Vite por cada commit/PR)"]
        rw["Regla de rewrite<br/>/api/* → API en Render"]
    end

    subgraph render["«node» Render · Web Service (plan gratuito)"]
        subgraph docker["«executionEnvironment» Contenedor Docker (JRE 21)"]
            jar["«artifact» igor-api.jar<br/>(Spring Boot)"]
        end
        env["Variables de entorno:<br/>DB_URL, DB_USER, DB_PASSWORD,<br/>MAIL_*, SECRETOS"]
    end

    subgraph neon["«node» Neon (PostgreSQL gestionado)"]
        pg[("«executionEnvironment» PostgreSQL<br/>BD igor · esquema versionado por Flyway")]
    end

    mailsrv["«node» Proveedor de correo<br/>(SMTP / API)"]

    subgraph ci["«node» GitHub"]
        gha["GitHub Actions<br/>build + tests + JaCoCo/Vitest"]
    end
    sonar["«node» SonarQube Cloud<br/>Quality Gate"]

    browser -->|"HTTPS 443 (dominio de Vercel)"| vercel
    rw -->|"HTTPS 443 (proxy de /api/*)"| docker
    docker -->|"JDBC + TLS (sslmode=require) :5432"| pg
    docker -->|"SMTP+STARTTLS :587 o HTTPS"| mailsrv
    gha -->|"Análisis + cobertura"| sonar
    gha -.->|"Despliegue en merge a main"| vercel
    gha -.->|"Deploy hook / auto-deploy"| render
```

Notas para acompañar el diagrama:
- El navegador **solo** habla con Vercel (un único origen): sin CORS y con cookie de sesión `HttpOnly; Secure; SameSite=Lax`.
- Render en plan gratuito se duerme: la primera petición tarda 30–60 s; la SPA debe mostrar un estado de "conectando".
- Ningún secreto en el frontend (las variables `VITE_*` son públicas); todos los secretos en variables de entorno de Render.
- Neon y Render en la misma región para reducir latencia.
