```dockerfile Dockerfile
# FROM: the base image, every Dockerfile starts here
FROM node:22-alpine

# WORKDIR: cd into this folder (created if missing) for the next lines
WORKDIR /app

# COPY + RUN: each line = one cached layer
# copy package*.json FIRST: npm ci is re-run only when dependencies change
COPY package*.json ./
RUN npm ci

# then the code (changes often → only the layers from here are rebuilt)
COPY . .

# ENV: a variable inside the container
ENV PORT=3000

# EXPOSE: documents the port (does NOT publish it, `-p` does)
EXPOSE 3000

# CMD: the command started by `docker run` (one per Dockerfile)
CMD ["node", "server.js"]
```

```bash .dockerignore
# NOT sent to the build (faster, smaller, no secrets in the image)
node_modules
dist
.git
.angular
*.log
.env
```
