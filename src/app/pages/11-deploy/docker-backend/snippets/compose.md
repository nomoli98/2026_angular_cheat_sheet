```yaml compose.yaml
services:
    db:
        image: postgres:17-alpine
        environment:
            POSTGRES_DB: appdb
            POSTGRES_USER: ${DB_USER:-app}
            POSTGRES_PASSWORD: ${DB_PASSWORD:-app}
        ports:
            - '5432:5432' # optional: only to connect from your PC (DBeaver, IntelliJ)
        volumes:
            - pgdata:/var/lib/postgresql/data # the data survives `docker compose down`
            # - ./db/init.sql:/docker-entrypoint-initdb.d/init.sql:ro  # runs on the FIRST start only
        healthcheck:
            test: ['CMD-SHELL', 'pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}']
            interval: 5s
            timeout: 3s
            retries: 10

    backend:
        build: . # the Dockerfile above
        ports:
            - '8080:8080'
        environment:
            # Spring maps SPRING_DATASOURCE_URL → spring.datasource.url
            # "db" = the service name, NOT localhost
            SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/appdb
            SPRING_DATASOURCE_USERNAME: ${DB_USER:-app}
            SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD:-app}
        depends_on:
            db:
                condition: service_healthy # wait until Postgres accepts connections
        healthcheck:
            test: ['CMD', 'wget', '-qO-', 'http://localhost:8080/actuator/health']
            interval: 10s
            timeout: 3s
            retries: 10
            start_period: 30s # the JVM needs time to start

volumes:
    pgdata:
```

```bash .env
# next to compose.yaml, read automatically. NEVER commit it (add to .gitignore)
DB_USER=app
DB_PASSWORD=a-real-password
```
