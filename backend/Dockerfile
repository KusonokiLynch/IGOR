# Imagen de la API para Render (ADR 0004). Se construye desde backend/.

# 1) Compilar. Primero solo el pom: si no cambia, Docker reutiliza las dependencias descargadas.
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Los tests ya corrieron en el CI antes de llegar aquí.
RUN mvn -q -B package -DskipTests

# 2) Ejecutar. Solo el JRE (sin compilador ni Maven) y un usuario sin privilegios.
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S igor && adduser -S igor -G igor
COPY --from=build /app/target/*.jar app.jar
USER igor
EXPOSE 8080
# El plan gratis de Render da 512 MB: la JVM usa como máximo el 75 % para el heap.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-XX:+ExitOnOutOfMemoryError", "-jar", "app.jar"]
