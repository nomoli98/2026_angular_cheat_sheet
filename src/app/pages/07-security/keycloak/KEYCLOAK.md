# Keycloak (optional add-on): login, register, roles, SSO with an identity provider

> 📖 **Official docs:** [Keycloak: getting started (Docker)](https://www.keycloak.org/getting-started/getting-started-docker) · [Keycloak: JavaScript adapter (keycloak-js)](https://www.keycloak.org/securing-apps/javascript-adapter) · [keycloak-angular (GitHub)](https://github.com/mauriciovigolo/keycloak-angular) · [jose (npm)](https://www.npmjs.com/package/jose) · [jwks-rsa (npm)](https://www.npmjs.com/package/jwks-rsa)

> ⚠️ **Optional.** Everything else in the cheat sheet works without it. These pages need **Docker** (`npm run keycloak`). Without it, they show how to start it and the code is still readable.

Demo pages:

| Page                       | What it shows                                                                                             |
| -------------------------- | --------------------------------------------------------------------------------------------------------- |
| `/security/keycloak/setup` | What Keycloak is, the words (realm, client, role...), Docker, the realm, `provideKeycloak()`              |
| `/security/keycloak/login` | Login / register / logout through Keycloak's pages, the ID token, `check-sso`                             |
| `/security/keycloak/roles` | Realm vs client roles, `createAuthGuard`, `*kaHasRoles`, a guarded `admin-area`                           |
| `/security/keycloak/api`   | `includeBearerTokenInterceptor`, two Node APIs checking the token with Keycloak's public keys, refresh    |
| `/security/keycloak/sso`   | Single sign-on, social login (GitHub), account console + required actions, common realm settings, theming |

Compared with the [token version](../token/TOKEN.md):

|                         | Token version (`auth-server.js`) | Keycloak                                                           |
| ----------------------- | -------------------------------- | ------------------------------------------------------------------ |
| Login / register form   | in Angular                       | **Keycloak's pages** (Angular redirects)                           |
| Who checks the password | your server (bcrypt)             | Keycloak                                                           |
| Token signed with       | a shared **secret** (HS256)      | Keycloak's **private key** (RS256), checked with its public key    |
| Token kept in           | `localStorage`                   | memory (keycloak-js), session found again with `check-sso`         |
| Roles                   | a `role` column in `db.json`     | realm / client roles, given in the admin console                   |
| For free                | –                                | forgot password, 2FA, social login, SSO, account page, brute force |

```
                 1. redirect                     2. login page (Keycloak's)
Angular :4200 ───────────────▶ Keycloak :8080 ◀──────────────── user
     ▲                              │
     │  3. back with #code=...      │
     └──────────────────────────────┘
     │  4. keycloak-js swaps the code (PKCE) → access token + refresh token + id token
     │
     ├── Bearer ──▶ auth-server.js      :3001/keycloak/*   jsonwebtoken + jwks-rsa ─┐
     └── Bearer ──▶ keycloak-server.mjs :3002/*            jose                    ─┴─▶ Keycloak public keys (JWKS)
```

---

## 1. Run Keycloak

```bash
# Docker Desktop installed, then:
npm run keycloak        # docker compose -f keycloak/docker-compose.yml up
npm run api:keycloak    # the jose API on :3002 (auth-server.js is already in npm run dev)
# or everything at once:
npm run dev:keycloak    # json-server + auth-server.js + keycloak-server.mjs + Keycloak + ng serve

npm run keycloak:down   # stop + delete the container (the realm is imported again next time)
```

- Admin console: <http://localhost:8080> (`admin` / `admin`, realm **master**: switch to **cheatsheet** top-left).
- First start: ~30 s (Docker downloads the image, Keycloak imports the realm).
- `keycloak/realm-export.json` is imported on start: client `angular-cheatsheet`, realm roles `user` / `admin`, client role `editor`, users:

| Username | Password            | Roles                              |
| -------- | ------------------- | ---------------------------------- |
| `bob`    | `BobIsTheBest99#`   | `user`, `admin`, `editor` (client) |
| `alice`  | `AliceIsTheBest99#` | `user`                             |

New users (Register) get `user` (realm default role).

> No Docker? Download the zip from keycloak.org (needs Java 21), copy `realm-export.json` into `data/import/`, run `bin/kc.bat start-dev --import-realm`.

---

## 2. Configure the realm (what's in `realm-export.json`)

| Setting                                       | Why                                                                              |
| --------------------------------------------- | -------------------------------------------------------------------------------- |
| Client `publicClient: true`                   | A browser app can't keep a secret. PKCE (`S256`) protects the code instead       |
| `standardFlowEnabled: true`                   | Authorization Code flow (the redirect)                                           |
| `directAccessGrantsEnabled: false`            | No password grant: Angular never handles passwords                               |
| `redirectUris: http://localhost:4200/*`       | Keycloak only sends codes back to these URLs (an attacker can't use your client) |
| `post.logout.redirect.uris`                   | Where `logout({ redirectUri })` may go                                           |
| `webOrigins: http://localhost:4200`           | CORS for the token request                                                       |
| Audience mapper → `cheatsheet-api`            | Puts `"aud": ["cheatsheet-api", ...]` in the access token: the APIs check it     |
| `registrationAllowed`, `resetPasswordAllowed` | "Register" and "Forgot password?" links on the login page                        |
| `accessTokenLifespan: 300`                    | 5 min access token (refreshed for you), 30 min idle session                      |

Changed something in the admin console? **Realm settings → Action → Partial export**, replace the file, commit it.

---

## 3. Angular

### Step 1. Install

```bash
npm install keycloak-angular keycloak-js
```

Plus `public/silent-check-sso.html` (used by `check-sso` in a hidden iframe):

```html
<!doctype html>
<html>
    <body>
        <script>
            parent.postMessage(location.href, location.origin);
        </script>
    </body>
</html>
```

### Step 2. Provide it (a real app)

```ts
// app.config.ts
provideKeycloak({
    config: environment.keycloak, // { url, realm, clientId }
    initOptions: {
        onLoad: 'check-sso',
        silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
        pkceMethod: 'S256',
    },
    features: [withAutoRefreshToken({ onInactivityTimeout: 'logout', sessionTimeout: 60_000 })],
    providers: [AutoRefreshTokenService, UserActivityService],
}),
{ provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG, useValue: [apiCondition] },
provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
```

| `onLoad`           | Effect                                                                           |
| ------------------ | -------------------------------------------------------------------------------- |
| `'check-sso'`      | Logged in if a Keycloak session exists, otherwise stays logged out (no redirect) |
| `'login-required'` | Every visitor is sent to the login page at once (back-office apps)               |

### Step 2 bis. What this cheat sheet does instead (lazy)

Keycloak must not be needed by the rest of the app, so nothing is in `app.config.ts`:

| File                                            | Role                                                                                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `core/services/keycloak-auth.service.ts`        | Owns the `Keycloak` instance, `init()` once, **checks the server first** (3 s), signals: `status`, `authenticated`, `realmRoles`... |
| `core/providers/keycloak.providers.ts`          | `provideLazyKeycloak()`: `Keycloak`, `KEYCLOAK_EVENT_SIGNAL`, the interceptor config and **its own `HttpClient`**                   |
| `pages/07-security/keycloak/keycloak.routes.ts` | `providers: provideLazyKeycloak()` on the parent route: only these pages have it                                                    |
| `core/guards/keycloak-role.guard.ts`            | `createAuthGuard` + waits for `init()` (and doesn't redirect to a dead login page)                                                  |
| `pages/07-security/keycloak/status/`            | The box on every page: starts Keycloak, "not running" help, log in / log out                                                        |

> 💡 The separate `HttpClient` matters: the app's `tokenInterceptor` (token version) is not in it, so the token-version JWT and the Keycloak token never end up on the same request.

### Step 3. Login, register, logout

```ts
keycloak.login({ redirectUri: window.location.href });
keycloak.register({ redirectUri: window.location.href });
keycloak.logout({ redirectUri: window.location.origin }); // ends the SSO session
keycloak.accountManagement(); // Keycloak's "my account" page
keycloak.login({ action: 'UPDATE_PASSWORD' }); // one task, then back (CONFIGURE_TOTP, UPDATE_PROFILE)
keycloak.login({ idpHint: 'github' }); // straight to GitHub
```

Who is logged in: `keycloak.idTokenParsed` (`preferred_username`, `email`, `name`), roles: `keycloak.tokenParsed.realm_access.roles`. keycloak-js is **not** reactive: `KeycloakAuthService` re-reads it on every `KEYCLOAK_EVENT_SIGNAL` event.

### Step 4. Roles

```ts
export const keycloakRoles = createAuthGuard<CanActivateFn>(
    async (route, state, { authenticated, grantedRoles, keycloak }) => {
        if (!authenticated) {
            await keycloak.login({ redirectUri: location.origin + state.url });
            return false;
        }
        const roles = (route.data['roles'] as string[]) ?? [];
        return (
            roles.every((r) => grantedRoles.realmRoles.includes(r)) ||
            inject(Router).parseUrl('/forbidden')
        );
    },
);
```

```html
<a *kaHasRoles="['admin']; checkRealm: true" routerLink="admin-area">Admin</a>
<!-- realm role -->
<button *kaHasRoles="['editor']">Edit</button>
<!-- client role -->
```

### Step 5. Send the token

```ts
const apiCondition = createInterceptorCondition<IncludeBearerTokenCondition>({
    urlPattern: /^http:\/\/localhost:3002(\/.*)?$/i, // ONLY your API
});
```

`includeBearerTokenInterceptor` refreshes the token if it's about to expire, then adds `Authorization: Bearer ...`.

---

## 4. The servers: checking a Keycloak token

Both do the same thing; pick one style:

| Step                | `auth-server.js` (`/keycloak/me`, `/keycloak/admin`)          | `keycloak-server.mjs` (`/me`, `/admin`, port 3002)         |
| ------------------- | ------------------------------------------------------------- | ---------------------------------------------------------- |
| Libraries           | `jsonwebtoken` + `jwks-rsa` (CommonJS)                        | `jose` (ES module)                                         |
| Get the public keys | `jwksClient({ jwksUri, cache: true })`                        | `createRemoteJWKSet(new URL(jwksUri))`                     |
| Verify              | `jwt.verify(token, getKey, { algorithms, issuer, audience })` | `jwtVerify(token, JWKS, { issuer, audience, algorithms })` |
| Role check          | `payload.realm_access.roles.includes('admin')` → else `403`   | same                                                       |

Always check: **signature**, `exp`, `iss` (your realm URL), `aud` (`cheatsheet-api`), and fix the algorithm (`RS256`): never trust the `alg` written in the token.

| Answer | When                                                   |
| ------ | ------------------------------------------------------ |
| `200`  | valid token (+ admin role on `/admin`)                 |
| `401`  | no token, expired, bad signature, wrong `iss` / `aud`  |
| `403`  | valid token, missing role                              |
| `503`  | the API can't download Keycloak's keys (Keycloak down) |

---

## 5. Most seen uses

- **Company SSO**: one realm, one client per app; log in once, every app is logged in. Logout from one = logout everywhere.
- **Social login**: Identity providers → GitHub / Google, no code change in Angular (`idpHint` for a direct button). Secrets in env variables: `"clientSecret": "${GITHUB_CLIENT_SECRET}"` in the realm file.
- **Company directory**: User federation → LDAP / Active Directory: users log in with their Windows account.
- **Account self-service**: profile, password, 2FA, sessions, linked accounts: the account console.
- **Branding**: a login theme (`theme.properties` + CSS) or [Keycloakify](https://www.keycloakify.dev).
- **Machine to machine**: a confidential client with "service account" (client credentials): a backend gets a token without a user.

---

## 6. In production

| Topic       | This demo                     | Real life                                                         |
| ----------- | ----------------------------- | ----------------------------------------------------------------- |
| Mode        | `start-dev`, HTTP             | `start`, **HTTPS**, `KC_HOSTNAME=auth.your-domain.com`            |
| Database    | built-in dev database         | PostgreSQL (`KC_DB=postgres`, `KC_DB_URL`...)                     |
| Admin       | `admin` / `admin`             | a strong password, or no bootstrap admin after setup              |
| Realm file  | imported on every fresh start | imported once, or managed with Terraform / keycloak-config-cli    |
| Brute force | off                           | Realm settings → Security defenses → Brute force detection **ON** |
| Emails      | no SMTP                       | Realm settings → Email: verify email + reset password work        |

---

## 🐛 Troubleshooting

### The pages say "Keycloak is not running"

`npm run keycloak` (Docker Desktop must be started). First start takes ~30 s, then click **Check again**. `realm "cheatsheet" not found`: the import didn't run (an old container): `npm run keycloak:down`, then `npm run keycloak`.

### `docker: command not found` / `npm run keycloak` fails

Install Docker Desktop, or use the zip (section 1).

### Keycloak page: `Invalid parameter: redirect_uri`

The URL Angular came from is not in the client's **Valid redirect URIs** (`http://localhost:4200/*`). Running on another port or `127.0.0.1`? Add it.

### Keycloak page: `Invalid redirect uri` after logout

**Valid post logout redirect URIs** is empty: set it (`http://localhost:4200/*`, or `+` = same as redirect URIs).

### `keycloak.init() failed` / logged out after every refresh

- `silent-check-sso.html` is missing from `public/` (404 in the iframe).
- The browser blocks third-party cookies and Keycloak is on another **site** than the app (`localhost` → `localhost` is fine, `app.com` → `auth.other.com` is not: put Keycloak on `auth.app.com`).

### CORS error on `/protocol/openid-connect/token`

The client's **Web origins** must contain `http://localhost:4200` (or `+`).

### API answers `401 invalid token: jwt audience invalid` / `unexpected "aud" claim value`

The access token has no `cheatsheet-api` audience: the audience mapper is missing (Clients → angular-cheatsheet → Client scopes → dedicated → Audience).

### API answers `401 ... jwt issuer invalid`

`iss` is the URL the **browser** used: `http://localhost:8080/realms/cheatsheet`. If the API reaches Keycloak by another name (`http://keycloak:8080` inside Docker), keep `issuer` = the public URL, only change `jwksUri`.

### API answers `503 cannot get Keycloak keys`

The API can't reach `KEYCLOAK_ISSUER/protocol/openid-connect/certs`. Keycloak is down, or the env variable points elsewhere.

### `*kaHasRoles` shows nothing

- Realm role? Add `checkRealm: true` (without it, only client roles are checked).
- `HasRolesDirective` not in the component's `imports`.
- `KEYCLOAK_EVENT_SIGNAL` not provided (it is, by `provideKeycloak` or `provideLazyKeycloak`).

### `NullInjectorError: No provider for _Keycloak`

You inject `Keycloak` outside `/security/keycloak` (lazy setup), or forgot `provideKeycloak()` (real app).

### `A 'Keycloak' instance can only be initialized once`

`init()` called twice on the same instance. `KeycloakAuthService.init()` memoizes the promise for this reason.
