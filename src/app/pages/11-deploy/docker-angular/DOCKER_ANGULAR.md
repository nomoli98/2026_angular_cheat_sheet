# Docker · Angular app

> 📖 **Official docs:** [Angular deployment](https://angular.dev/tools/cli/deployment) · [nginx image](https://hub.docker.com/_/nginx) · [Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)

Once built, an Angular app is **static files**. The image builds them with Node, then ships only **nginx + the files**.

Demo page: `/deploy/docker-angular`. Before: [Docker basics](../docker-basics/DOCKER_BASICS.md).

```
docker build
  stage 1  node:22-alpine   npm ci → ng build → dist/angular-cheat-sheet/browser/
  stage 2  nginx:alpine     copy browser/ + nginx.conf          ← the image

docker run -p 8080:80
  browser → localhost:8080 → nginx (port 80) → index.html, main-ABC.js…
```

---

## 1. `Dockerfile` (project root, next to `package.json`)

```dockerfile
# ---------- stage 1: build ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx ng build --configuration docker

# ---------- stage 2: serve ----------
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/angular-cheat-sheet/browser /usr/share/nginx/html
EXPOSE 80
```

- `npm ci`: exact versions from `package-lock.json`, fails if out of sync.
- Output = `dist/<project name>/browser` (name in `angular.json` → `projects`).

`.dockerignore`:

```
node_modules
dist
.angular
.git
coverage
test-results
playwright-report
*.log
.env
```

Without it, your Windows `node_modules` is copied into a Linux image.

---

## 2. `nginx.conf`

```nginx
server {
    listen 80;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;

    gzip on;
    gzip_types text/plain text/css application/javascript application/json image/svg+xml;

    location / {
        try_files $uri $uri/ /index.html;   # SPA fallback
    }

    location ~* \.(?:js|css|woff2?|ttf|svg|png|jpg|jpeg|gif|ico|webp)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }

    location = /index.html {
        add_header Cache-Control "no-cache";
    }
}
```

**Why `try_files`?** The router changes the URL without asking the server. On a refresh the browser asks nginx for `/security/login`, which isn't a file → 404. `try_files` answers `index.html`, Angular reads the URL and shows the page.

**Caching**: hashed files (`main-ABC123.js`) change name every build → cache 1 year. `index.html` → never cached, it points to the new files.

---

## 3. The API URL

`environment.ts` is **baked in at build time**. Use relative URLs in a `docker` configuration and let nginx forward them ([Compose page](../docker-compose/DOCKER_COMPOSE.md)):

```ts
// src/environments/environment.docker.ts
export const environment = {
    apiUrl: '/api',
    authUrl: '/auth',
};
```

`angular.json` → `architect.build.configurations`:

```json
"docker": {
    "fileReplacements": [
        { "replace": "src/environments/environment.ts", "with": "src/environments/environment.docker.ts" }
    ],
    "outputHashing": "all",
    "optimization": true,
    "sourceMap": false
}
```

Same origin for page and API = **no CORS**, no host hard-coded in the image.

---

## 4. Build and run

```bash
docker build -t angular-front .
docker run -d --name front -p 8080:80 angular-front    # http://localhost:8080
docker logs front
curl -I http://localhost:8080/security/login           # 200
docker rm -f front                                     # before running a new build
```

---

## Gotchas

| Symptom                                | Cause / fix                                                                              |
| -------------------------------------- | ---------------------------------------------------------------------------------------- |
| “Welcome to nginx!”                    | wrong `COPY --from=build` path. `docker run --rm angular-front ls /usr/share/nginx/html` |
| 404 on refresh                         | no `try_files`, or `nginx.conf` not copied                                               |
| calls `localhost:3000` and fails       | URL baked at build time → rebuild with the right configuration                           |
| `npm ci` → `EUSAGE`                    | `package-lock.json` missing / out of sync: `npm install` locally, commit the lock file   |
| app under a sub-path                   | `ng build --base-href /app/`                                                             |
| “can I just run `ng serve` in Docker?” | for development only. Slow, big, not secure: ship nginx                                  |
