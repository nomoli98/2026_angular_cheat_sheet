# Docker · Spring Boot (Maven) + PostgreSQL

> 📖 **Official docs:** [Spring Boot with Docker](https://spring.io/guides/topicals/spring-boot-docker) · [Spring Boot container images](https://docs.spring.io/spring-boot/reference/packaging/container-images/index.html) · [postgres image](https://hub.docker.com/_/postgres) · [eclipse-temurin image](https://hub.docker.com/_/eclipse-temurin)

A Spring Boot API built with Maven + its PostgreSQL database, one container each, wired by Compose.

Demo page: `/deploy/docker-backend`.

```
docker build (backend)
  stage 1  maven:3.9-eclipse-temurin-21   mvn package → target/app.jar
  stage 2  eclipse-temurin:21-jre-alpine  copy app.jar               ← the image

docker compose up
  ┌──────────────┐  jdbc:postgresql://db:5432   ┌──────────────┐
  │ backend:8080 │ ───────────────────────────▶ │ db:5432      │──▶ volume pgdata
  └──────────────┘                              └──────────────┘
   waits for db to be "healthy" before starting
```

---

## 1. Prepare the project

`pom.xml` (on top of the usual `spring-boot-starter-parent` + `spring-boot-maven-plugin`):

```xml
<properties>
    <java.version>21</java.version>
</properties>
<dependencies>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-web</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-data-jpa</artifactId></dependency>
    <dependency><groupId>org.springframework.boot</groupId><artifactId>spring-boot-starter-actuator</artifactId></dependency>
    <dependency><groupId>org.postgresql</groupId><artifactId>postgresql</artifactId><scope>runtime</scope></dependency>
</dependencies>
```

`src/main/resources/application.properties`:

```properties
server.port=8080
spring.datasource.url=jdbc:postgresql://localhost:5432/appdb
spring.datasource.username=app
spring.datasource.password=app
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
management.endpoints.web.exposure.include=health
```

**Env variables override properties** (relaxed binding): `SPRING_DATASOURCE_URL` → `spring.datasource.url`. Keep `localhost` defaults for running without Docker, override in Compose. No special profile needed.

---

## 2. `Dockerfile`

```dockerfile
# ---------- build ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B dependency:go-offline
COPY src ./src
RUN mvn -B package -DskipTests

# ---------- run ----------
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S spring && adduser -S spring -G spring
USER spring
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75", "-jar", "app.jar"]
```

`.dockerignore`:

```
target
.git
.idea
.vscode
*.iml
.env
```

| Line                           | Why                                             |
| ------------------------------ | ----------------------------------------------- |
| `pom.xml` + `go-offline` first | dependencies cached until `pom.xml` changes     |
| `-DskipTests`                  | tests run in CI, not on every image build       |
| `*-jre-alpine`                 | ~200 MB instead of ~800 MB, no Maven, no source |
| `USER spring`                  | not root                                        |
| `MaxRAMPercentage=75`          | heap sized from the container's memory limit    |

Java version = the same in `<java.version>`, the `maven` image and the `temurin` image.

**Faster rebuilds** (BuildKit cache mount, keeps `~/.m2` between builds):

```dockerfile
RUN --mount=type=cache,target=/root/.m2 mvn -B package -DskipTests
```

**No Dockerfile at all**: `./mvnw spring-boot:build-image -Dspring-boot.build-image.imageName=my-backend` (Cloud Native Buildpacks).

---

## 3. `compose.yaml` with PostgreSQL

```yaml
services:
    db:
        image: postgres:17-alpine
        environment:
            POSTGRES_DB: appdb
            POSTGRES_USER: ${DB_USER:-app}
            POSTGRES_PASSWORD: ${DB_PASSWORD:-app}
        ports:
            - '5432:5432'
        volumes:
            - pgdata:/var/lib/postgresql/data
        healthcheck:
            test: ['CMD-SHELL', 'pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}']
            interval: 5s
            timeout: 3s
            retries: 10

    backend:
        build: .
        ports:
            - '8080:8080'
        environment:
            SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/appdb
            SPRING_DATASOURCE_USERNAME: ${DB_USER:-app}
            SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD:-app}
        depends_on:
            db:
                condition: service_healthy
        healthcheck:
            test: ['CMD', 'wget', '-qO-', 'http://localhost:8080/actuator/health']
            interval: 10s
            timeout: 3s
            retries: 10
            start_period: 30s

volumes:
    pgdata:
```

`.env` (next to `compose.yaml`, in `.gitignore`):

```
DB_USER=app
DB_PASSWORD=a-real-password
```

- `POSTGRES_*` only act on the **first** start (empty volume).
- `db` = service name. From your PC: `localhost:5432` (published port).
- `service_healthy` + `pg_isready`: Spring waits until Postgres accepts connections.
- `$${...}` in the healthcheck: `$$` = a literal `$` for the container's shell, not a Compose variable.
- SQL to run on the first start: mount it in `/docker-entrypoint-initdb.d/`.

---

## 4. CORS (only when Angular is on another origin)

```java
@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE")
                .allowCredentials(true);
    }
}
```

Behind the nginx proxy ([Compose page](../docker-compose/DOCKER_COMPOSE.md)) page and API share the origin → not needed.

---

## 5. Run

```bash
docker compose up -d --build
docker compose ps                         # STATUS: healthy
docker compose logs -f backend
curl http://localhost:8080/actuator/health
docker compose exec db psql -U app -d appdb   # \dt, select ..., \q
docker compose up -d --build backend      # after a Java change
docker compose down                       # data kept
docker compose down -v                    # ⚠️ data deleted
```

---

## Gotchas

| Symptom                                         | Fix                                                                |
| ----------------------------------------------- | ------------------------------------------------------------------ |
| `Connection to localhost:5432 refused`          | use `db` in the JDBC URL                                           |
| `password authentication failed` after a change | user created on first start: `down -v` (⚠️ data) or `ALTER USER`   |
| `no main manifest attribute, in app.jar`        | `spring-boot-maven-plugin` missing                                 |
| `COPY failed` on `target/*.jar`                 | Maven build failed earlier, read the build output                  |
| `UnsupportedClassVersionError`                  | jar compiled for a newer Java than the runtime image               |
| `postgres:18+` loses data                       | mount the volume on `/var/lib/postgresql` (not `.../data`)         |
| port 5432 open on a server                      | don't publish it; the backend reaches `db` via the Compose network |
