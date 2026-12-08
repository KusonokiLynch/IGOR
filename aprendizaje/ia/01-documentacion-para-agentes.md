---
id: LECCION-IA-01
tipo: leccion
estado: borrador
actualizado: 2026-12-08
resumen: "Cómo organizar la documentación para que los agentes de IA la naveguen leyendo lo mínimo: revelación progresiva, IDs buscables, enlaces relativos, frontmatter, subagentes y permisos. Ejemplo real: la bóveda de IGOR."
relacionados: [CLAUDE.md, docs/README.md, .claude/agents/explorador-docs.md, .claude/settings.json]
---

# IA · Lección 1 · Documentación que los agentes navegan bien

> **Caso real:** la configuración que convirtió este repo en la bóveda de Obsidian del proyecto (2026-12-08). Todos los archivos que se citan existen: ábrelos mientras lees.

## La idea que cambia todo

**El agente no ve el grafo.** La vista de grafo de Obsidian es para personas. Un agente como Claude navega **leyendo archivos y siguiendo enlaces**, y cada línea que lee ocupa su **ventana de contexto**, que es limitada:

- Si se llena con lo que no sirve, el agente olvida lo importante, se equivoca más y cuesta más.
- "Navegar bien" significa **llegar al dato correcto leyendo lo menos posible**.

Todo lo demás de esta lección sale de esa idea.

## 1. Revelación progresiva: de lo general a lo específico

Se organiza en capas, y cada una dice a dónde ir después:

```
CLAUDE.md (≈50 líneas, se carga siempre)
   └─> docs/README.md (mapa: una línea por documento)
          └─> el documento (primero el frontmatter)
                 └─> la sección exacta (Grep + Read con offset)
```

**Contraejemplo:** un agente que abre `backlog.md` (≈970 líneas) para leer una sola historia gasta veinte veces más contexto del necesario.

## 2. IDs estables: la navegación más barata

Una búsqueda por ID (`### HU-3.8`) lleva a la línea exacta sin leer nada más. Para que funcione:

- **Todo tiene ID:** `HU-3.8`, `T-10.2`, `ADR-0006`, `RNF-SEG-09`, `SCRUM-63`.
- **Siempre se escribe igual.** Si un documento pone "HU 3.8", otro "HU-3.8" y un tercero "historia 3.8", la búsqueda falla.
- **`CLAUDE.md` dice dónde vive cada tipo de ID**, así el agente sabe en qué archivo buscar.

Es la misma lección que el **lenguaje ubicuo** del dominio: un concepto, un nombre.

## 3. Enlaces relativos, no `[[wikilinks]]`

| Enlace | Qué hace el agente |
|---|---|
| `[ADR 0006](decisiones/0006-almacenamiento-archivos.md)` | Abre la ruta directamente |
| `[[0006-almacenamiento-archivos]]` | Tiene que **buscar** primero dónde está el archivo. GitHub tampoco lo entiende. |

Obsidian puede trabajar con enlaces Markdown normales: eso es lo que configura `.obsidian/app.json` (`useMarkdownLinks: true`, `newLinkFormat: relative`).

**Por la misma razón no se usan** Dataview (el agente ve la consulta, no el resultado), Canvas (es JSON, caro de leer) ni los embeds `![[...]]`.

## 4. Frontmatter: decidir sin leer

Las primeras líneas de cada documento:

```yaml
---
id: ADR-0006
tipo: decision
estado: propuesta
resumen: "Archivos de entregables en Cloudflare R2; en PostgreSQL solo los metadatos."
relacionados: [docs/esquema/esquema.sql, docs/02-requisitos.md]
---
```

- `resumen` responde **"¿es este el archivo que busco?"** en una línea.
- `relacionados` dice a dónde seguir sin abrir el documento entero.
- `estado` evita que el agente tome por decisión algo que todavía es borrador.

Obsidian muestra el frontmatter como *Properties*: el mismo dato sirve a personas y a agentes.

## 5. Una sola fuente de verdad

Si el mismo dato vive en dos documentos, tarde o temprano dicen cosas distintas, y el agente no sabe a cuál creerle. Por eso el diagrama ER de 03-dominio muestra solo las claves y **enlaza** a `esquema.sql` para las columnas.

Es la regla de la base de datos (no guardar valores derivados) aplicada a la documentación.

## 6. Subagentes: delegar para no ensuciar el contexto

`.claude/agents/explorador-docs.md` define un agente especializado:

- **Solo lectura** (`Read`, `Grep`, `Glob`): no puede romper nada.
- **Modelo rápido y barato** (Haiku): buscar no requiere el modelo más potente.
- **Devuelve la respuesta con citas `ruta:línea`**, en 10 líneas o menos.

El agente principal recibe **la conclusión**, no los archivos que se leyeron para llegar a ella. Su contexto queda libre para el trabajo de verdad.

## 7. Permisos: las reglas importantes no dependen de la buena voluntad

`CLAUDE.md` dice "no leas `CU/`". Pero una instrucción se puede olvidar o malinterpretar. `.claude/settings.json` lo **impide**:

```json
{ "permissions": { "deny": ["Read(./CU/**)"] } }
```

Es el mismo principio que los `CHECK` de la base de datos ([arquitectura, lección 2](../arquitectura/02-esquema-fisico.md) §1): la regla escrita orienta, pero lo que **protege** es el mecanismo que la hace cumplir.

## Resumen

| Principio | En IGOR |
|---|---|
| Revelación progresiva | `CLAUDE.md` → `docs/README.md` → documento → sección |
| IDs estables | Tabla de IDs en `CLAUDE.md` |
| Enlaces relativos | `.obsidian/app.json` |
| Frontmatter | Todos los documentos de `docs/` y `aprendizaje/` |
| Una fuente de verdad | El ER enlaza a `esquema.sql` |
| Subagentes | `.claude/agents/explorador-docs.md` |
| Permisos | `.claude/settings.json` |

## Para practicar

1. Pídele a Claude, desde la carpeta del repo, "¿qué pasa si rechazan una solicitud sin motivo?" y fíjate qué archivos abre y en qué orden.
2. Escribe un documento nuevo con frontmatter y agrégalo al mapa `docs/README.md`.
3. Busca en el repo un dato que esté repetido en dos documentos. ¿Cuál debería ser el dueño?
