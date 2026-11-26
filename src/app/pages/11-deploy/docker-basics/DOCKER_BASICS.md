# Docker basics

> 📖 **Official docs:** [Get started](https://docs.docker.com/get-started/) · [Dockerfile reference](https://docs.docker.com/reference/dockerfile/) · [CLI reference](https://docs.docker.com/reference/cli/docker/) · [Docker Desktop on Windows](https://docs.docker.com/desktop/setup/install/windows-install/)

Docker packs your app **with everything it needs to run** into one box that starts the same way everywhere.

Demo page: `/deploy/docker-basics`. Next pages: [Angular](../docker-angular/DOCKER_ANGULAR.md) · [Fake API](../docker-fake-api/DOCKER_FAKE_API.md) · [Spring Boot + PostgreSQL](../docker-backend/DOCKER_BACKEND.md) · [Compose](../docker-compose/DOCKER_COMPOSE.md).

---

## The words you need

| Word             | Meaning                                                                       | Analogy        |
| ---------------- | ----------------------------------------------------------------------------- | -------------- |
| **Image**        | read-only template: OS files + runtime + your app. Built once                 | a class        |
| **Container**    | a running, isolated copy of an image. Many per image                          | an instance    |
| **Dockerfile**   | the recipe that builds an image                                               | the source     |
| **Layer**        | one per instruction, cached. Change a line → it and the next ones are rebuilt |                |
| **Registry**     | where images live (Docker Hub, GHCR...)                                       | npm registry   |
| **Port mapping** | `-p 8080:80` = localhost:8080 on the PC → port 80 in the container            |                |
| **Volume**       | storage that survives the container (databases)                               | an external HD |
| **Compose**      | one YAML file that starts several containers together                         |                |

```
Dockerfile ──docker build──▶ Image ──docker run──▶ Container(s)
                               │
                          docker push / pull
                               ▼
                           Registry
```

A VM runs a whole OS (GBs, minutes). A container shares the host kernel (MBs, a second). On Windows, Docker Desktop runs containers in a light Linux VM (WSL 2): you write **Linux** Dockerfiles.

---

## 1. Install on Windows

```powershell
wsl --install            # admin PowerShell, then reboot
# install Docker Desktop, Settings → General → "Use the WSL 2 based engine"
docker --version
docker compose version
docker run --rm hello-world
```

Docker Desktop must be **running** for any `docker` command to work.

---

## 2. Anatomy of a Dockerfile

```dockerfile
FROM node:22-alpine          # base image
WORKDIR /app                 # cd (created if missing)
COPY package*.json ./        # dependencies first → cached layer
RUN npm ci                   # build time
COPY . .                     # then the code (changes often)
ENV PORT=3000                # variable inside the container
EXPOSE 3000                  # documentation only, -p publishes
CMD ["node", "server.js"]    # start time, one per Dockerfile
```

| Instruction   | When        | Does                                         |
| ------------- | ----------- | -------------------------------------------- |
| `FROM`        | build       | base image (`AS name` to name a stage)       |
| `WORKDIR`     | build       | current folder                               |
| `COPY`        | build       | files from the build context into the image  |
| `RUN`         | build       | runs a command, result saved in a layer      |
| `ENV`         | build + run | environment variable                         |
| `ARG`         | build       | variable only available while building       |
| `EXPOSE`      | —           | documents a port                             |
| `USER`        | build + run | run as this user (not root)                  |
| `CMD`         | run         | default start command (overridable)          |
| `ENTRYPOINT`  | run         | fixed start command, `CMD` becomes its args  |
| `HEALTHCHECK` | run         | command Docker runs to know if the app is OK |

`.dockerignore` (same syntax as `.gitignore`) keeps files out of the build context:

```
node_modules
dist
.git
.angular
*.log
.env
```

---

## 3. Multi-stage builds

Build tools are heavy, runtimes are light. Several `FROM` in one file: the last stage is the image, the others are thrown away.

```dockerfile
FROM node:22-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM nginx:alpine
COPY --from=build /app/dist/my-app/browser /usr/share/nginx/html
```

Used on every next page: Angular (Node → nginx) and Spring Boot (Maven + JDK → JRE).

---

## 4. Everyday commands

| Command                                   | Does                                         |
| ----------------------------------------- | -------------------------------------------- |
| `docker build -t my-app .`                | build the image from `./Dockerfile`          |
| `docker run -p 8080:80 my-app`            | start a container, publish the port          |
| `docker run -d --name web -p 8080:80 ...` | in the background, with a name               |
| `docker run --rm -it my-app sh`           | throwaway container with a shell             |
| `docker run -e KEY=value ...`             | env variable (`--env-file .env` for a file)  |
| `docker run -v pgdata:/var/lib/... ...`   | named volume (`-v ${PWD}/x:/x` = bind mount) |
| `docker ps` / `docker ps -a`              | running / all containers                     |
| `docker images`                           | local images                                 |
| `docker logs -f web`                      | follow the output                            |
| `docker exec -it web sh`                  | shell inside a running container             |
| `docker stop web` / `docker start web`    | stop / restart                               |
| `docker rm web` / `docker rmi my-app`     | delete container / image                     |

## 5. Free disk space

```bash
docker system df          # who uses the space
docker container prune    # stopped containers
docker image prune -a     # images no container uses
docker volume prune       # ⚠️ unused volumes = their data
docker system prune       # containers + networks + dangling images
```

---

## Gotchas

- `error during connect … dockerDesktopLinuxEngine` → Docker Desktop isn't started.
- In a container, `localhost` = **the container itself**. Other containers of the same Compose project are reached by **service name** (`http://api:3000`).
- A server must listen on `0.0.0.0`, not `localhost`, or it can't be reached from outside the container.
- `port is already allocated` → the host port is taken (`ng serve`, an old container). Stop it or map another port.
- No secrets in the Dockerfile: they end up in the image. Pass them at run time.
- Changed the code? **Rebuild** the image: a container never picks changes up by itself.
