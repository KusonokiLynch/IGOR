---
id: ADR-0001
tipo: decision
estado: aceptada
actualizado: 2026-12-02
resumen: "El backend es una API REST y el frontend una SPA separada."
relacionados: [docs/decisiones/0002-react-typescript.md]
---

# ADR 0001 · Backend como API REST y frontend como SPA

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Contexto
El IGOR original es Spring MVC con 35 plantillas Thymeleaf que cargan Tailwind desde el CDN de pruebas. Las vistas mezclan presentación y lógica, cuesta probarlas y el proyecto no muestra un stack de frontend moderno en el portafolio.

## Decisión
Spring Boot pasa a ser solo una **API REST** que responde JSON, y el frontend se vuelve una **SPA** (aplicación de una sola página) independiente. En el backend se mantiene la organización **por módulos de negocio** (`com.igor.<modulo>`) que se introdujo en el PR #1.

## Alternativas descartadas
- **Seguir con Thymeleaf y solo cambiar los estilos:** es lo que menos trabajo da, pero no aporta experiencia en frontend.
- **Arquitectura hexagonal:** demasiado pesada para un dominio que todavía es casi todo CRUD. Se puede reconsiderar en módulos con más reglas, como Solicitudes.

## Consecuencias
- Hay que manejar autenticación entre dos aplicaciones (ver ADR 0004).
- El backend se puede probar con tests de API, sin un navegador.
- Las plantillas Thymeleaf actuales se descartan.
