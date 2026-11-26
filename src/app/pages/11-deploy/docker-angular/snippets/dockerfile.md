```dockerfile Dockerfile
# ---------- stage 1: build (Node + Angular CLI, thrown away) ----------
FROM node:22-alpine AS build
WORKDIR /app

# dependencies first: this layer is reused until package*.json changes
COPY package*.json ./
RUN npm ci

# then the source, and build for production
COPY . .
# --configuration docker: uses environment.docker.ts (see step 3)
RUN npx ng build --configuration docker

# ---------- stage 2: serve (nginx, ~50 MB, what you ship) ----------
FROM nginx:alpine

# our config: SPA fallback + caching (+ /api proxy on the Compose page)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# only the built files. Angular 17+ puts them in dist/<project>/browser
COPY --from=build /app/dist/angular-cheat-sheet/browser /usr/share/nginx/html

EXPOSE 80
# no CMD: the nginx image already starts nginx in the foreground
```

```bash .dockerignore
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
