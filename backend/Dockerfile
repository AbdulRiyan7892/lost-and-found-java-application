# Stage 1: Build Spring Boot JAR with Maven
FROM maven:3.9.9-eclipse-temurin-21 AS build
WORKDIR /app

COPY pom.xml .
RUN mvn -B -q dependency:go-offline

COPY src ./src
RUN mvn -B -DskipTests clean package

# Stage 2: Minimal Java 21 runtime
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN mkdir -p /app/uploads /app/data

COPY --from=build /app/target/*.jar app.jar
COPY uploads/sample-*.jpg /app/uploads/

ENV PORT=8080 \
    UPLOAD_DIR=/app/uploads \
    H2_CONSOLE_ENABLED=false \
    SEED_ENABLED=true

EXPOSE 8080

ENTRYPOINT ["java", "-XX:+UseContainerSupport", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]
