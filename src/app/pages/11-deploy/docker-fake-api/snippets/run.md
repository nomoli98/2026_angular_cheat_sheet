```bash terminal (docker run)
# Git Bash / Linux. In PowerShell, end the lines with ` instead of \
cd fake-api
docker build -t fake-api .

# a network: containers on it find each other by --name
docker network create cheatsheet

# json-server → http://localhost:3000
docker run -d --name api --network cheatsheet -p 3000:3000 fake-api

# auth-server: SAME image, other command, and it calls json-server by its name "api"
docker run -d --name auth --network cheatsheet -p 3001:3001 \
  -e DATA_URL=http://api:3000/securePeople \
  -e JWT_SECRET=change-me-please \
  fake-api npm run auth

# check
curl http://localhost:3000/people
docker logs auth
```

```yaml fake-api/compose.yaml
# same thing in one file: docker compose up -d --build
services:
    api:
        build: .
        ports:
            - '3000:3000'
        volumes:
            # optional: keep the data on your PC (survives docker compose down)
            - ./db.json:/app/db.json

    auth:
        build: .
        command: npm run auth # overrides CMD
        ports:
            - '3001:3001'
        environment:
            DATA_URL: http://api:3000/securePeople # "api" = the service name
            JWT_SECRET: ${JWT_SECRET:-change-me-please} # from .env, or this default
        depends_on:
            - api
```
