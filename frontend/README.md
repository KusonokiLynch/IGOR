# Frontend de IGOR

React + TypeScript + Vite + MUI. Se publica en Vercel (ver [ADR-0004](../docs/decisiones/0004-despliegue.md)).

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (una vez) |
| `npm run demo` | Abre la app con una API simulada: no necesita el back |
| `npm run dev` | Abre la app en `http://localhost:5173`; manda `/api` al back en el puerto 8080 |
| `npm test` | Corre los tests |
| `npm run coverage` | Tests con cobertura (mínimo 90 %) |
| `npm run lint` | Revisa el estilo del código |
| `npm run build` | Genera la versión de producción en `dist/` |

## Probar las pantallas sin el back
Con `npm run demo` entra en `/iniciar-sesion` con cualquier contraseña de 10 caracteres o más y uno de estos correos:

| Correo | Qué muestra |
|---|---|
| `director@example.com`, `supervisor@example.com`, `trabajador@example.com`, `cliente@example.com` | El panel de cada rol |
| `pendiente@example.com` | El mismo error que un correo que no existe |
| `desactivada@example.com` | Que la cuenta está desactivada |

Con una contraseña corta falla, y al quinto intento sale el bloqueo. Los enlaces del correo se prueban con `/activar?token=x` y `/restablecer?token=x`; con `token=vencido` o `token=usado` fallan.

## Cómo está organizado
- `src/api/`: lo único que habla con el back. `tipos.ts` es el contrato, `http.ts` la versión real y `simulada.ts` la de demostración y tests.
- `src/sesion/`: quién está conectado y qué páginas protege.
- `src/menu.ts`: las opciones del menú por rol. Cada módulo nuevo agrega la suya.
- `src/componentes/`: piezas que usan varias páginas.

`src/rutas.tsx` dice qué página se ve en cada dirección; `src/paginas/` tiene las páginas, `src/layout/` el marco que comparten y `src/tema.ts` los colores.
