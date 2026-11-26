// ng build (production). ng serve uses environment.development.ts
export const environment = {
    apiUrl: 'http://localhost:3000',
    authUrl: 'http://localhost:3001', // auth-server.js
    keycloakApiUrl: 'http://localhost:3002', // keycloak-server.mjs
    keycloak: {
        url: 'http://localhost:8080', // real app: https://auth.your-domain.com
        realm: 'cheatsheet',
        clientId: 'angular-cheatsheet',
    },
};
