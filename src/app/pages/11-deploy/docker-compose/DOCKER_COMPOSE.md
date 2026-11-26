# Docker Compose (the whole stack in one command)

> 📖 **Official docs:** [Compose](https://docs.docker.com/compose/) · [Compose file reference](https://docs.docker.com/reference/compose-file/) · [nginx proxy_pass](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_pass) · [Angular dev proxy](https://angular.dev/tools/cli/serve#proxying-to-a-backend-server)

One `compose.yaml` describes every container (build, ports, env, volumes, start order). `docker compose up` starts the whole stack.

Demo page: `/deploy/docker-compose`. Before: [Angular](../docker-angular/DOCKER_ANGULAR.md) · [Fake API](../docker-fake-api/DOCKER_FAKE_API.md) · [Spring Boot + PostgreSQL](../docker-backend/DOCKER_BACKEND.md).

---

## 1. Anatomy

```yaml
services:
    backend: # name = host name on the network
        build: ./backend # or: image: postgres:17-alpine
        ports:
            - '8080:8080' # HOST:CONTAINER, only what the PC must open
        environment:
            SECRET: ${SECRET} # from .env (${SECRET:-default} for a fallback)
        volumes:
            - data:/var/lib/data # named volume
            - ./conf:/etc/conf:ro # bind mount, read-only
        depends_on:
            - db
        restart: unless-stopped

volumes:
    data:
```

- Compose creates **one network**: services reach each other by **name** (`http://backend:8080`), no `ports` needed for that.
- `docker-compose.yml` (old name, e.g. `keycloak/`) and `compose.yaml` both work. No `version:` line anymore.

---

## 2. Commands (from the folder of `compose.yaml`)

| Command                              | Does                                          |
| ------------------------------------ | --------------------------------------------- |
| `docker compose up -d --build`       | build what changed + start all, in background |
| `docker compose up -d --build front` | one service                                   |
| `docker compose ps`                  | status (healthy?)                             |
| `docker compose logs -f [service]`   | follow logs                                   |
| `docker compose exec backend sh`     | shell in a service                            |
| `docker compose restart front`       | restart, no rebuild                           |
| `docker compose stop`                | stop, keep containers                         |
| `docker compose down`                | delete containers + network (volumes kept)    |
| `docker compose down -v`             | ⚠️ + volumes = database gone                  |
| `docker compose config`              | print the resolved file (find typos)          |

`docker compose` (space). `docker-compose` (dash) is the deprecated v1.

---

## 3. Small examples

### A · front + fake API (this repo)

Angular built with `--configuration docker` (`apiUrl: '/api'`, `authUrl: '/auth'`).

```yaml
services:
    front:
        build: .
        ports:
            - '8080:80'
        depends_on: [api, auth]
    api:
        build: ./fake-api
    auth:
        build: ./fake-api
        command: npm run auth
        environment:
            DATA_URL: http://api:3000/securePeople
            JWT_SECRET: ${JWT_SECRET:-change-me-please}
        depends_on: [api]
```

```nginx
location /api/  { proxy_pass http://api:3000/; }    # /api/people → /people
location /auth/ { proxy_pass http://auth:3001/; }   # /auth/login → /login
location /      { try_files $uri $uri/ /index.html; }
```

### B · Spring Boot + PostgreSQL

See [DOCKER_BACKEND.md](../docker-backend/DOCKER_BACKEND.md#3-composeyaml-with-postgresql).

### The trailing slash in `proxy_pass`

| `proxy_pass`                 | `/api/people` goes to            |
| ---------------------------- | -------------------------------- |
| `http://api:3000/` (slash)   | `http://api:3000/people`         |
| `http://backend:8080` (none) | `http://backend:8080/api/people` |

---

## 4. Full stack: Angular + Spring Boot + PostgreSQL behind nginx

```
                       ┌──────────── compose network ────────────┐
 browser ──:80──▶ frontend (nginx)                                 │
                 │  /            → Angular files (index.html…)     │
                 │  /api/…  ───proxy──▶ backend:8080 ──jdbc──▶ db:5432 ──▶ pgdata
                 └─────────────────────────────────────────────────┘
 only port 80 is published. backend and db are unreachable from outside
```

```
my-project/
├── compose.yaml
├── .env                  (in .gitignore)
├── frontend/             Dockerfile (node → nginx), nginx.conf, environment.docker.ts
└── backend/              Dockerfile (maven → JRE), pom.xml, src/
```

`compose.yaml`:

```yaml
services:
    frontend:
        build: ./frontend
        ports:
            - '80:80'
        depends_on:
            backend:
                condition: service_healthy
        restart: unless-stopped

    backend:
        build: ./backend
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

`frontend/nginx.conf`:

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    location /api/ {
        proxy_pass http://backend:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

`.env`:

```
DB_NAME=appdb
DB_USER=app
DB_PASSWORD=a-real-password
```

- **One origin** for page + API → no CORS, no backend URL in the Angular build.
- Only nginx is published; backend and db have **no ports**.
- Start order: `db` healthy → `backend` healthy → `frontend`.
- Spring reads `X-Forwarded-*` with `server.forward-headers-strategy=framework`.

---

## 5. While developing: `ng serve` + backend in Docker

`proxy.conf.json`:

```json
{
    "/api": { "target": "http://localhost:8080", "secure": false, "changeOrigin": true }
}
```

`angular.json` → `serve.options.proxyConfig: "proxy.conf.json"`. Publish `8080` on the backend, then:

```bash
docker compose up -d db backend
ng serve      # :4200/api/... → :8080/api/...
```

---

## Gotchas

| Symptom                                | Fix                                                                |
| -------------------------------------- | ------------------------------------------------------------------ |
| `502 Bad Gateway` on `/api`            | backend not ready / crashed (`logs backend`) / wrong name or port  |
| `host not found in upstream "backend"` | service name in `nginx.conf` ≠ the one in `compose.yaml`           |
| Spring 404 on `/api/...`               | trailing slash in `proxy_pass`, or no `/api` prefix in controllers |
| YAML error                             | indentation, no tabs. `docker compose config` shows the line       |
| `.env` change ignored                  | `docker compose up -d` again (containers keep their old values)    |
| app not ready though `depends_on`      | add a healthcheck + `condition: service_healthy`                   |
