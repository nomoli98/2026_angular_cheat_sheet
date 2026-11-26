```json fake-api/package.json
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
