```bash 1. GitHub side
# https://github.com/settings/developers → OAuth Apps → New OAuth App
#   Homepage URL:               http://localhost:4200
#   Authorization callback URL: http://localhost:8080/realms/cheatsheet/broker/github/endpoint
# → copy the Client ID, generate a Client secret
```

```bash 2. Keycloak side (admin console)
# realm cheatsheet → Identity providers → GitHub
#   Alias:         github          (used in the callback URL and in idpHint)
#   Client ID:     <from GitHub>
#   Client Secret: <from GitHub>
#   → Add
# Keycloak's login page now shows a "GitHub" button. First login = a new Keycloak user,
# linked to the GitHub account (Account console → Linked accounts).
# Google, Microsoft, Facebook, GitLab, any OIDC / SAML provider: same steps.
```

```ts 3. Angular: nothing to change (or skip Keycloak's page)
// the GitHub button is on Keycloak's page: login() is enough
this._keycloak.login();

// "Log in with GitHub" button in YOUR app: go straight to GitHub
this._keycloak.login({ idpHint: 'github' });
```
