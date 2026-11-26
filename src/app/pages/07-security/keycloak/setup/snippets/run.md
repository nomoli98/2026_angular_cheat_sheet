```bash terminal
# 1. install Docker Desktop (https://www.docker.com/products/docker-desktop), then:
npm run keycloak        # docker compose -f keycloak/docker-compose.yml up
# admin console: http://localhost:8080  (admin / admin)

# stop + forget everything (the realm is imported again on next start)
npm run keycloak:down

# all servers at once: json-server, auth-server.js, keycloak-server.mjs, Keycloak, ng serve
npm run dev:keycloak
```

```yaml keycloak/docker-compose.yml
services:
    keycloak:
        image: quay.io/keycloak/keycloak:26.4
        command: start-dev --import-realm # dev mode + import the realm file below
        environment:
            KC_BOOTSTRAP_ADMIN_USERNAME: admin # admin of the "master" realm
            KC_BOOTSTRAP_ADMIN_PASSWORD: admin
        ports:
            - '8080:8080'
        volumes:
            - ./realm-export.json:/opt/keycloak/data/import/cheatsheet-realm.json:ro
```

```bash without Docker
# needs Java 21. Download the zip from https://www.keycloak.org/downloads
bin/kc.bat start-dev --import-realm   # Windows (kc.sh on Linux / macOS)
# copy keycloak/realm-export.json into <keycloak>/data/import/ first
```
