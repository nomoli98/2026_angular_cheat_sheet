```bash Project layout
my-project/
├── compose.yaml          ← starts everything
├── .env                  ← passwords (in .gitignore)
├── frontend/             ← the Angular project
│   ├── Dockerfile        ← node build → nginx
│   ├── nginx.conf        ← SPA fallback + /api proxy
│   └── src/environments/environment.docker.ts   (apiUrl: '/api')
└── backend/              ← the Spring Boot project
    ├── Dockerfile        ← maven build → JRE
    ├── pom.xml
    └── src/main/java/...  (@RestController @RequestMapping("/api/..."))
```

```yaml compose.yaml
services:
    frontend:
        build: ./frontend
        ports:
            - '80:80' # http://localhost: the only door into the stack
        depends_on:
            backend:
                condition: service_healthy
        restart: unless-stopped

    backend:
        build: ./backend
        # no ports: only nginx reaches it, through the network
        environment:
            SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/${DB_NAME}
            SPRING_DATASOURCE_USERNAME: ${DB_USER}
            SPRING_DATASOURCE_PASSWORD: ${DB_PASSWORD}
        depends_on:
            db:
                condition: service_healthy
        healthcheck:
            test: ['CMD', 'wget', '-qO-', 'http://localhost:8080/actuator/health']
            interval: 10s
            retries: 10
            start_period: 30s
        restart: unless-stopped

    db:
        image: postgres:17-alpine
        # no ports: only the backend reaches it
        environment:
            POSTGRES_DB: ${DB_NAME}
            POSTGRES_USER: ${DB_USER}
            POSTGRES_PASSWORD: ${DB_PASSWORD}
        volumes:
            - pgdata:/var/lib/postgresql/data
        healthcheck:
            test: ['CMD-SHELL', 'pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}']
            interval: 5s
            retries: 10
        restart: unless-stopped

volumes:
    pgdata:
```

```nginx frontend/nginx.conf
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    # /api/... → the Spring Boot container. NO trailing "/" after 8080:
    # the path is kept as is (/api/people → backend:8080/api/people)
    location /api/ {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # Angular routes → index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(?:js|css|woff2?|svg|png|jpg|ico|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
```

```bash .env
DB_NAME=appdb
DB_USER=app
DB_PASSWORD=a-real-password
```
