```dockerfile Dockerfile
# ---------- stage 1: build the jar (Maven + full JDK, thrown away) ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# pom.xml first + download the dependencies: cached until pom.xml changes
COPY pom.xml .
RUN mvn -B dependency:go-offline

# then the code → only this part re-runs when you edit a .java file
COPY src ./src
# tests run in CI, not in every image build
RUN mvn -B package -DskipTests

# ---------- stage 2: run (JRE only, no Maven, no source code) ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# a non-root user
RUN addgroup -S spring && adduser -S spring -G spring
USER spring

# the fat jar built by spring-boot-maven-plugin
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
# MaxRAMPercentage: the JVM sizes its heap from the CONTAINER memory limit
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

```bash .dockerignore
target
.git
.idea
.vscode
*.iml
.env
```

```dockerfile Dockerfile (faster rebuilds)
# same stage 1, but the Maven repo is kept between builds (BuildKit cache mount):
# changing pom.xml no longer re-downloads EVERY dependency
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B package -DskipTests
```
