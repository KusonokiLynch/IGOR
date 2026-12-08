# IGOR — guía para agentes

Plataforma para agencias de software: solicitud → proyecto → hitos y tareas → entregables → cierre.
Monorepo: `backend/` (Spring Boot), `frontend/` (React + TS, pendiente), `docs/` (producto), `aprendizaje/` (lecciones), `contexto/` (estado).
El repo también es la **bóveda de Obsidian** del proyecto: toda nota vive aquí, versionada.

## Cómo navegar (de lo general a lo específico)

1. **Estado actual** → `contexto/proyecto.md`. **Qué pasó y cuándo** → `contexto/bitacora.md` (la entrada más reciente va arriba; lee solo las primeras entradas).
2. **Mapa de documentos** → `docs/README.md`: cada documento con una línea de resumen.
3. **Busca por ID antes de abrir archivos** (Grep):

   | ID | Dónde | Ojo |
   |---|---|---|
   | `HU-x.y`, `T-x.y`, `E1`..`E10` | `docs/historias/backlog.md` | ≈950 líneas: busca `### HU-3.8`, no lo leas entero |
   | reglas del negocio, glosario, ciclos de vida | `docs/03-dominio.md` | reglas numeradas en §2 ("regla 5" = 5.º ítem) |
   | `RNF-XXX-NN`, matriz de autorización | `docs/02-requisitos.md` | matriz en §4 |
   | `ADR-NNNN` | `docs/decisiones/NNNN-*.md` | |
   | tablas y restricciones | `docs/esquema/esquema.sql` | secciones por épica (`-- E3 ·`) |
   | `SCRUM-NN` | Jira (kusonoki.atlassian.net) | cada issue lleva la etiqueta `ref-<ID>`, p. ej. `ref-HU-3.8` |
   | lecciones (`LECCION-ARQ-NN`, `LECCION-IA-NN`) | `aprendizaje/` (mapa en `aprendizaje/README.md`) | separado de `docs/`: explica el porqué |

4. **Lee el frontmatter primero** (primeras 12 líneas): `resumen` dice si el archivo sirve y `relacionados` dice a dónde seguir.
5. `docs/legado/` describe el sistema **viejo** (SENA, MongoDB). Úsalo solo para preguntas sobre el original o el porqué de una decisión.
6. Para búsquedas amplias en la documentación, delega en el subagente `explorador-docs`.

## Cómo escribir documentación

- **Enlaces:** Markdown relativos `[texto](ruta.md)`. Nunca `[[wikilinks]]` ni embeds `![[...]]`: los agentes y GitHub no los resuelven.
- **Frontmatter** obligatorio en cada `.md` de `docs/` y `aprendizaje/` (plantilla en `docs/README.md`).
- **IDs:** todo elemento nuevo sigue el formato existente y se escribe siempre igual (es lo que hace funcionar la búsqueda).
- **Una sola fuente de verdad:** enlazar, no copiar. Si algo cambia, se cambia en su documento dueño.
- Nada de Dataview ni Canvas: los índices son listas estáticas.
- Español, claro y directo. El dueño está aprendiendo arquitectura y React: explicar el porqué de cada decisión.
- Después de cada avance, actualizar `contexto/proyecto.md` y agregar la entrada arriba en `contexto/bitacora.md`.

## Reglas que no se rompen

- `CU/` tiene datos personales reales y contraseñas: no se lee, no se versiona.
- Repo **público**: nada de secretos, tokens ni datos personales en docs, commits o issues.
- Tokens en `C:\Tokens\` (git, jira, sonar): se usan, nunca se imprimen.
- Commits como `KusonokiLynch <165979164+KusonokiLynch@users.noreply.github.com>`.
- Sin reescribir el historial de git sin permiso. Commits y PR solo cuando el dueño lo pide.
- Calidad (ADR-0005): cobertura ≥ 90 % y duplicación < 1 % en código nuevo.
