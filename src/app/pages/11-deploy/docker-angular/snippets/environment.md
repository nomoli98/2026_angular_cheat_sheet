```ts src/environments/environment.docker.ts
// ng build --configuration docker (replaces environment.ts)
// relative URLs: the browser calls the SAME host as the page (nginx),
// nginx forwards /api/... to the backend container (see the Compose page)
export const environment = {
    apiUrl: '/api',
    authUrl: '/auth',
};
```

```json angular.json
"configurations": {
    "production": { "...": "..." },
    "docker": {
        "fileReplacements": [
            {
                "replace": "src/environments/environment.ts",
                "with": "src/environments/environment.docker.ts"
            }
        ],
        "outputHashing": "all",
        "optimization": true,
        "sourceMap": false
    }
}
```
