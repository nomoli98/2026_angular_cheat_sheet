```ts environment.ts
export const environment = {
    apiUrl: 'http://localhost:3000', // ✅ public info
    // stripeSecretKey: 'sk_live_...', ❌ anyone can read the bundle
};
```

```ts app.config.ts
// csrf, only when auth uses cookies (on by default with these names)
provideHttpClient(withXsrfConfiguration({ cookieName: 'XSRF-TOKEN', headerName: 'X-XSRF-TOKEN' }));
```

```bash terminal
npm audit          # known vulnerabilities in your dependencies
npm audit fix      # safe upgrades only
ng update          # keep Angular (and its security fixes) up to date
```
