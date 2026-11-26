// Standalone API protected by Keycloak (port 3002), see KEYCLOAK.md
// Same job as the /keycloak/* routes of auth-server.js, with `jose` instead of jsonwebtoken + jwks-rsa.
// .mjs: jose is an ES module (import, not require)

import http from 'node:http';
import { createRemoteJWKSet, jwtVerify } from 'jose';

const PORT = 3002;
const ISSUER = process.env.KEYCLOAK_ISSUER ?? 'http://localhost:8080/realms/cheatsheet';
const AUDIENCE = 'cheatsheet-api'; // added by the audience mapper of the client

// fetches + caches Keycloak's PUBLIC keys, picks the one matching the token's "kid"
const JWKS = createRemoteJWKSet(new URL(`${ISSUER}/protocol/openid-connect/certs`));

// ---------- the routes ----------

// logged in with Keycloak (any role)
async function me(headers) {
    const [payload, error] = await authenticate(headers);
    if (error) return error;
    return [200, user(payload)];
}

// realm role "admin" only
async function admin(headers) {
    const [payload, error] = await authenticate(headers); // 401: who are you?
    if (error) return error;
    const u = user(payload);
    if (!u.roles.includes('admin')) return [403, { message: 'forbidden: admin role needed' }];
    return [200, { ...u, secret: 'only admins can read this' }];
}

// ---------- authentication ----------

// [payload, null] or [null, error]
async function authenticate(headers) {
    const auth = headers['authorization'] ?? '';
    if (!auth.startsWith('Bearer ')) return [null, [401, { message: 'no token' }]];
    try {
        // signature (public key) + exp + iss + aud, in one call
        const { payload } = await jwtVerify(auth.slice('Bearer '.length), JWKS, {
            issuer: ISSUER,
            audience: AUDIENCE,
            algorithms: ['RS256'],
        });
        return [payload, null];
    } catch (err) {
        if (err.code === 'ERR_JWT_EXPIRED') return [null, [401, { message: 'token expired' }]];
        // fetch failed / too slow: Keycloak is down (not the caller's fault)
        if (err.code === 'ERR_JWKS_TIMEOUT' || !err.code?.startsWith('ERR_JW')) {
            return [null, [503, { message: 'cannot get Keycloak keys (is Keycloak running?)' }]];
        }
        return [null, [401, { message: `invalid token: ${err.message}` }]]; // bad signature, iss, aud...
    }
}

function user(payload) {
    return {
        server: 'keycloak-server.mjs (jose)',
        sub: payload.sub,
        username: payload.preferred_username,
        email: payload.email,
        roles: payload.realm_access?.roles ?? [],
        expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
}

// ---------- the server ----------

const server = http.createServer(async (req, res) => {
    // CORS: allow the Authorization header
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    if (req.method === 'OPTIONS') return res.writeHead(204).end(); // preflight

    const send = ([status, json]) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(json));
    };

    const route = `${req.method} ${req.url.split('?')[0]}`;
    if (route === 'GET /me') return send(await me(req.headers));
    if (route === 'GET /admin') return send(await admin(req.headers));
    if (route === 'GET /health') return send([200, { ok: true }]);
    send([404, { message: 'not found' }]);
});

server.listen(PORT, () =>
    console.log(`Keycloak API on http://localhost:${PORT} (issuer: ${ISSUER})`),
);
