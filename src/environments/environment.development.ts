// ng serve (replaces environment.ts). Same properties in both
export const environment = {
    apiUrl: 'http://localhost:3000', // json-server
    authUrl: 'http://localhost:3001', // auth-server.js
    keycloakApiUrl: 'http://localhost:3002', // keycloak-server.mjs (optional, KEYCLOAK.md)
    // optional Keycloak pages: npm run keycloak (keycloak/docker-compose.yml)
    keycloak: {
        url: 'http://localhost:8080',
        realm: 'cheatsheet',
        clientId: 'angular-cheatsheet',
    },
};
