```dockerfile fake-api/Dockerfile
FROM node:22-alpine
WORKDIR /app

# only the server's dependencies, not Angular's
COPY package*.json ./
RUN npm install --omit=dev

# the servers + a fresh database from the seed
COPY auth-server.js db.seed.json ./
RUN cp db.seed.json db.json

# don't run as root (the node image ships a "node" user)
RUN chown -R node:node /app
USER node

EXPOSE 3000 3001

# default = json-server. The auth container overrides it (see below)
CMD ["npm", "run", "api"]
```

```bash fake-api/.dockerignore
node_modules
db.json
*.md
```
