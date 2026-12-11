---
id: ADR-0002
tipo: decision
estado: aceptada
actualizado: 2026-12-02
resumen: "Frontend en React + TypeScript con Vite."
relacionados: [docs/decisiones/0001-api-rest-y-spa.md]
---

# ADR 0002 · React + TypeScript para el frontend

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión
**React + TypeScript**, con **Vite** como herramienta para compilar y servir en desarrollo.

## Por qué
- React es la librería de frontend con más demanda a nivel global, lo que suma en el portafolio.
- TypeScript agrega tipos estáticos, como en Java: los errores aparecen al compilar y no en producción, y además encaja con los DTO del backend.
- Vite arranca en milisegundos y es el estándar actual para proyectos nuevos de React.

## Alternativas descartadas
- **Angular:** encaja muy bien con Java, pero el dueño del producto prefiere aprender React.
- **Vue:** más fácil de aprender, pero con menos ofertas de trabajo.

## Consecuencias
- El dueño del producto todavía no conoce React, así que cada concepto nuevo se documenta en `aprendizaje/`.
- La librería de componentes y estilos es **MUI** (elegida el 2026-12-09 frente a Mantine; Tailwind ya se había dejado de lado). IGOR tiene muchas listas y MUI ofrece su Data Grid; además es la más pedida en ofertas de React y la que más ejemplos tiene para aprender. A cambio, personalizar los estilos cuesta más.
