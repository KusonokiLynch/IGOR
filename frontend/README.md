# Frontend de IGOR

React + TypeScript + Vite + MUI. Se publica en Vercel (ver [ADR-0004](../docs/decisiones/0004-despliegue.md)).

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (una vez) |
| `npm run dev` | Abre la app en `http://localhost:5173` |
| `npm test` | Corre los tests |
| `npm run coverage` | Tests con cobertura (mínimo 90 %) |
| `npm run lint` | Revisa el estilo del código |
| `npm run build` | Genera la versión de producción en `dist/` |

`src/rutas.tsx` dice qué página se ve en cada dirección; `src/paginas/` tiene las páginas, `src/layout/` el marco que comparten y `src/tema.ts` los colores.
