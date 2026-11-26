```js auth-server.js (jsonwebtoken + jwks-rsa)
// npm install -D jsonwebtoken jwks-rsa   (CommonJS: require)
const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');

const KEYCLOAK_ISSUER = 'http://localhost:8080/realms/cheatsheet';
const keycloakKeys = jwksClient({
    jwksUri: `${KEYCLOAK_ISSUER}/protocol/openid-connect/certs`, // Keycloak's PUBLIC keys
    cache: true,
    rateLimit: true,
});

function verifyKeycloakToken(token) {
    // jwt.verify asks for the key matching the token's "kid"
    const getKey = (header, callback) =>
        keycloakKeys
            .getSigningKey(header.kid)
            .then((key) => callback(null, key.getPublicKey()), callback);

    return new Promise((resolve, reject) =>
        jwt.verify(
            token,
            getKey,
            { algorithms: ['RS256'], issuer: KEYCLOAK_ISSUER, audience: 'cheatsheet-api' },
            (err, payload) => (err ? reject(err) : resolve(payload)),
        ),
    );
}

// GET /keycloak/admin
async function keycloakAdmin(headers) {
    const auth = headers['authorization'] ?? '';
    if (!auth.startsWith('Bearer ')) return [401, { message: 'no token' }];
    const payload = await verifyKeycloakToken(auth.slice(7)).catch(() => null);
    if (!payload) return [401, { message: 'invalid token' }]; // who are you?
    if (!payload.realm_access?.roles?.includes('admin')) return [403, { message: 'forbidden' }]; // allowed?
    return [200, { secret: 'only admins can read this' }];
}
```

```js keycloak-server.mjs (jose)
// npm install -D jose   (ES module: import, file ends in .mjs)
import { createRemoteJWKSet, jwtVerify } from 'jose';

const ISSUER = 'http://localhost:8080/realms/cheatsheet';
const JWKS = createRemoteJWKSet(new URL(`${ISSUER}/protocol/openid-connect/certs`)); // fetch + cache

async function authenticate(headers) {
    const auth = headers['authorization'] ?? '';
    if (!auth.startsWith('Bearer ')) return [null, [401, { message: 'no token' }]];
    try {
        // signature + exp + iss + aud in one call
        const { payload } = await jwtVerify(auth.slice(7), JWKS, {
            issuer: ISSUER,
            audience: 'cheatsheet-api',
            algorithms: ['RS256'],
        });
        return [payload, null];
    } catch (err) {
        if (err.code === 'ERR_JWT_EXPIRED') return [null, [401, { message: 'token expired' }]];
        return [null, [401, { message: `invalid token: ${err.message}` }]];
    }
}

// GET /admin
async function admin(headers) {
    const [payload, error] = await authenticate(headers);
    if (error) return error;
    if (!payload.realm_access?.roles?.includes('admin')) return [403, { message: 'forbidden' }];
    return [200, { secret: 'only admins can read this' }];
}
```

```bash run them
npm run api:auth       # auth-server.js on :3001 (already in npm run dev)
npm run api:keycloak   # keycloak-server.mjs on :3002
```
