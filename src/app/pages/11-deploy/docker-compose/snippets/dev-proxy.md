```json proxy.conf.json
{
    "/api": {
        "target": "http://localhost:8080",
        "secure": false,
        "changeOrigin": true
    }
}
```

```json angular.json
"serve": {
    "builder": "@angular/build:dev-server",
    "options": {
        "proxyConfig": "proxy.conf.json"
    }
}
```

```bash terminal
# backend + db in Docker, Angular with hot reload on your PC
docker compose up -d db backend
ng serve        # http://localhost:4200/api/... → localhost:8080/api/...
```
