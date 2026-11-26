# Docker · Fake API (json-server + auth server)

> 📖 **Official docs:** [node image](https://hub.docker.com/_/node) · [Networking](https://docs.docker.com/engine/network/) · [json-server 0.17](https://github.com/typicode/json-server/tree/v0.17.4)

The fake API ([FAKE-API.md](../../../../../fake-api/FAKE-API.md)) = **json-server** (:3000, data) + **auth-server.js** (:3001, bcrypt + JWT, calls json-server). In Docker: **one image, two containers**.

Demo page: `/deploy/docker-fake-api`.

```
                    network "cheatsheet"
 browser ──:3000──▶ ┌─────────────┐
                    │ api         │ json-server --host 0.0.0.0
 browser ──:3001──▶ ├─────────────┤
                    │ auth        │ node auth-server.js
                    │  DATA_URL = http://api:3000/securePeople
                    └─────────────┘
```

---

## 1. `fake-api/package.json`

Only the server's dependencies (the root one drags Angular, Playwright...):

```json
{
    "name": "fake-api",
    "private": true,
    "scripts": {
        "api": "json-server --watch db.json --host 0.0.0.0 --port 3000",
        "auth": "node auth-server.js"
    },
    "dependencies": {
        "bcryptjs": "^3.0.3",
        "json-server": "0.17.4",
        "jsonwebtoken": "^9.0.3",
        "jwks-rsa": "^4.1.0"
    }
}
```

`--host 0.0.0.0`: json-server defaults to `localhost` = unreachable from outside the container.

---

## 2. `fake-api/Dockerfile`

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY auth-server.js db.seed.json ./
RUN cp db.seed.json db.json
RUN chown -R node:node /app
USER node
EXPOSE 3000 3001
CMD ["npm", "run", "api"]
```

`fake-api/.dockerignore`:

```
node_modules
db.json
*.md
```

- Fresh `db.json` from the seed in every new container.
- `USER node`: not root.
- `CMD` = default only: `docker run fake-api npm run auth` / `command:` in Compose replaces it.

---

## 3. Run

### With `docker run`

```bash
cd fake-api
docker build -t fake-api .
docker network create cheatsheet
docker run -d --name api  --network cheatsheet -p 3000:3000 fake-api
docker run -d --name auth --network cheatsheet -p 3001:3001 \
  -e DATA_URL=http://api:3000/securePeople \
  -e JWT_SECRET=change-me-please \
  fake-api npm run auth
```

### With Compose (`fake-api/compose.yaml`)

```yaml
services:
    api:
        build: .
        ports:
            - '3000:3000'
        volumes:
            - ./db.json:/app/db.json # optional: data kept on your PC
    auth:
        build: .
        command: npm run auth
        ports:
            - '3001:3001'
        environment:
            DATA_URL: http://api:3000/securePeople
            JWT_SECRET: ${JWT_SECRET:-change-me-please}
        depends_on:
            - api
```

```bash
docker compose up -d --build
docker compose logs -f auth
docker compose down
```

The Angular app (`npm start`) works unchanged: it calls `localhost:3000` / `:3001`, which are published.

---

## Gotchas

| Symptom                                 | Fix                                                               |
| --------------------------------------- | ----------------------------------------------------------------- |
| empty reply / connection reset on :3000 | json-server needs `--host 0.0.0.0`                                |
| auth 500, `ECONNREFUSED 127.0.0.1:3000` | `DATA_URL` must use the service name (`http://api:3000/...`)      |
| data gone after `down`                  | normal without the `./db.json` volume                             |
| `port is already allocated`             | stop `npm run dev` first                                          |
| auth starts before json-server is ready | `depends_on` waits for the start only; OK here (calls on request) |
