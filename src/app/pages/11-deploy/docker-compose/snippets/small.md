```yaml A · compose.yaml (front + fake API)
# Angular (nginx) + json-server + auth-server, this repo's stack
# the Angular image is built with --configuration docker (apiUrl: '/api', authUrl: '/auth')
services:
    front:
        build: .
        ports:
            - '8080:80' # the ONLY port opened: http://localhost:8080
        depends_on:
            - api
            - auth

    api:
        build: ./fake-api # no ports: only nginx talks to it

    auth:
        build: ./fake-api
        command: npm run auth
        environment:
            DATA_URL: http://api:3000/securePeople
            JWT_SECRET: ${JWT_SECRET:-change-me-please}
        depends_on:
            - api
```

```nginx A · nginx.conf (front + fake API)
server {
    listen 80;
    root /usr/share/nginx/html;
    index index.html;

    # /api/people → http://api:3000/people
    # the trailing "/" in proxy_pass REMOVES the /api prefix
    location /api/ {
        proxy_pass http://api:3000/;
    }

    # /auth/login → http://auth:3001/login
    location /auth/ {
        proxy_pass http://auth:3001/;
        proxy_set_header Authorization $http_authorization;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

```yaml B · compose.yaml (Spring Boot + PostgreSQL)
# the backend alone (test it with curl / Postman, or Angular on ng serve + CORS)
# full explanation: the "Spring Boot + PostgreSQL" page
services:
    db:
        image: postgres:17-alpine
        environment:
            POSTGRES_DB: appdb
            POSTGRES_USER: app
            POSTGRES_PASSWORD: ${DB_PASSWORD:-app}
        volumes:
            - pgdata:/var/lib/postgresql/data
        healthcheck:
            test: ['CMD-SHELL', 'pg_isready -U app -d appdb']
            interval: 5s
            retries: 10

    backend:
        build: .
        ports:
            - '8080:8080'
        environment:
            SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/appdb
            SPRING_DATASOURCE_USERNAME: app
            SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD:-app}
        depends_on:
            db:
                condition: service_healthy

volumes:
    pgdata:
```
