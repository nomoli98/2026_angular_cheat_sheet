```ts environment.ts (ng build)
// production values
export const environment = {
    production: true,
    apiUrl: 'https://api.my-app.com',
};
```

```ts environment.development.ts (ng serve)
// SAME properties, dev values
export const environment = {
    production: false,
    apiUrl: 'http://localhost:3000',
};
```

```bash create them
ng generate environments
```
