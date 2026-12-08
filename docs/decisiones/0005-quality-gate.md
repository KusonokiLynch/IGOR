---
id: ADR-0005
tipo: decision
estado: aceptada
actualizado: 2026-12-02
resumen: "Quality Gate de SonarQube Cloud: cobertura >= 90 % y duplicación < 1 % en código nuevo."
relacionados: [docs/02-requisitos.md]
---

# ADR 0005 · Quality Gate en SonarQube Cloud

- **Estado:** Aceptada
- **Fecha:** 2026-12-02

## Decisión
Ningún PR se fusiona a `main` si no pasa este gate, que se aplica al **código nuevo**:

| Métrica | Umbral |
|---------|--------|
| Cobertura | **≥ 90 %** |
| Líneas duplicadas | **< 1 %** |
| Fiabilidad, seguridad y mantenibilidad | **A** |
| Security hotspots revisados | **100 %** |

La cobertura se mide con **JaCoCo** en el backend y **Vitest** en el frontend, y la reporta un **GitHub Action**. El análisis automático de SonarQube Cloud no puede importar cobertura, así que hay que pasar a análisis desde CI.

## Por qué solo al código nuevo
Si se aplicara a todo el código, el gate fallaría desde el primer día por el código heredado. Aplicado al código nuevo (*Clean as You Code*), todo lo que se escribe desde ahora cumple. Y como el backend se reescribe, al final el proyecto entero quedará dentro de los umbrales.

## Consecuencias
- Hay que excluir de la cobertura el código que no tiene lógica, como la configuración y la clase `main`. Esas exclusiones se documentan en [05-calidad](../05-calidad.md).
- Con el umbral de duplicación tan bajo hay que extraer componentes y utilidades comunes desde el principio.
