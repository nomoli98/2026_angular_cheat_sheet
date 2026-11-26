// Auth server (bcrypt + JWT) in front of json-server, see TOKEN.md
// + optional /keycloak/* routes: checks tokens signed by Keycloak, see KEYCLOAK.md

const http = require('http');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const jwksClient = require('jwks-rsa');

const PORT = 3001;
const DATA_URL = process.env.DATA_URL ?? 'http://localhost:3000/securePeople';
// ⚠️ demo secret: a real one comes from an env variable
const JWT_SECRET = process.env.JWT_SECRET ?? 'demo-secret-change-me';
const JWT_EXPIRES_IN = 60 * 60; // 1 hour
const BCRYPT_ROUNDS = 10;

// Keycloak: no secret here, only its PUBLIC keys (fetched on the first request, then cached)
const KEYCLOAK_ISSUER = process.env.KEYCLOAK_ISSUER ?? 'http://localhost:8080/realms/cheatsheet';
const KEYCLOAK_AUDIENCE = 'cheatsheet-api'; // added by the audience mapper of the client
const keycloakKeys = jwksClient({
    jwksUri: `${KEYCLOAK_ISSUER}/protocol/openid-connect/certs`,
    cache: true, // keys rarely change
    rateLimit: true, // a token with an unknown kid can't make us spam Keycloak
});

// ---------- the routes ----------

async function register(body) {
    const [taken] = await data(`?email=${encodeURIComponent(body.email ?? '')}`);
    if (taken) return [409, { message: 'email already taken' }];

    // the server hashes, never the browser
    const password = await bcrypt.hash(String(body.password ?? ''), BCRYPT_ROUNDS);
    const user = await data('', { method: 'POST', body: { ...body, password, role: 'user' } });
    return [201, { token: sign(user), user: withoutPassword(user) }];
}

async function login(body) {
    const [user] = await data(`?email=${encodeURIComponent(body.email ?? '')}`);
    const ok = user && (await bcrypt.compare(String(body.password ?? ''), user.password));
    if (!ok) return [401, { message: 'bad credentials' }];

    // demo: short token, to watch it expire
    const seconds = Number(body.expiresInSeconds);
    const expiresIn = seconds >= 5 && seconds <= 3600 ? seconds : JWT_EXPIRES_IN;
    return [200, { token: sign(user, expiresIn), user: withoutPassword(user) }];
}

// logged in (any role)
async function me(headers) {
    const [user, error] = await authenticate(headers);
    if (error) return error;
    return [200, withoutPassword(user)];
}

// admin only: the real authorization check
async function users(headers) {
    const [user, error] = await authenticate(headers); // 401: who are you?
    if (error) return error;
    if (user.role !== 'admin') return [403, { message: 'forbidden' }]; // 403: allowed?
    const all = await data('');
    return [200, all.map(withoutPassword)];
}

// ---------- Keycloak routes (the same token as keycloak-server.mjs) ----------

// logged in with Keycloak (any role)
async function keycloakMe(headers) {
    const [payload, error] = await authenticateKeycloak(headers);
    if (error) return error;
    return [200, keycloakUser(payload, 'auth-server.js (jsonwebtoken + jwks-rsa)')];
}

// realm role "admin" only
async function keycloakAdmin(headers) {
    const [payload, error] = await authenticateKeycloak(headers); // 401: who are you?
    if (error) return error;
    const user = keycloakUser(payload, 'auth-server.js (jsonwebtoken + jwks-rsa)');
    if (!user.roles.includes('admin')) return [403, { message: 'forbidden: admin role needed' }];
    return [200, { ...user, secret: 'only admins can read this' }];
}

// [payload, null] or [null, error]. The signature is checked with Keycloak's public key
async function authenticateKeycloak(headers) {
    const auth = headers['authorization'] ?? '';
    if (!auth.startsWith('Bearer ')) return [null, [401, { message: 'no token' }]];
    try {
        return [await verifyKeycloakToken(auth.slice('Bearer '.length)), null];
    } catch (err) {
        if (err.name === 'TokenExpiredError') return [null, [401, { message: 'token expired' }]];
        // the key callback failed: Keycloak is down (or the kid is unknown)
        if (String(err.message).includes('public key callback')) {
            return [null, [503, { message: 'cannot get Keycloak keys (is Keycloak running?)' }]];
        }
        return [null, [401, { message: `invalid token: ${err.message}` }]];
    }
}

// jwt.verify + a function that finds the key by the "kid" of the token header
function verifyKeycloakToken(token) {
    const getKey = (header, callback) =>
        keycloakKeys
            .getSigningKey(header.kid)
            .then((key) => callback(null, key.getPublicKey()))
            .catch(callback);

    return new Promise((resolve, reject) =>
        jwt.verify(
            token,
            getKey,
            // never trust the "alg" of the token: say which one you accept
            { algorithms: ['RS256'], issuer: KEYCLOAK_ISSUER, audience: KEYCLOAK_AUDIENCE },
            (err, payload) => (err ? reject(err) : resolve(payload)),
        ),
    );
}

// what both Keycloak servers answer
function keycloakUser(payload, server) {
    return {
        server,
        sub: payload.sub,
        username: payload.preferred_username,
        email: payload.email,
        roles: payload.realm_access?.roles ?? [],
        expiresAt: new Date(payload.exp * 1000).toISOString(),
    };
}

// ---------- authentication: who is calling? ----------

// [user, null] or [null, 401]. Role read from the DB, not the token
async function authenticate(headers) {
    const auth = headers['authorization'] ?? '';
    if (!auth.startsWith('Bearer ')) return [null, [401, { message: 'no token' }]];

    let payload;
    try {
        // checks signature + expiry
        payload = jwt.verify(auth.slice('Bearer '.length), JWT_SECRET);
    } catch (err) {
        const message = err.name === 'TokenExpiredError' ? 'token expired' : 'invalid token';
        return [null, [401, { message }]];
    }

    const user = await data(`/${payload.sub}`).catch(() => null);
    if (!user) return [null, [401, { message: 'user not found' }]];
    return [user, null];
}

// ---------- helpers ----------

// readable by anyone: no secrets
function sign(user, expiresIn = JWT_EXPIRES_IN) {
    const payload = { sub: String(user.id), name: user.name, email: user.email, role: user.role };
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
}

function withoutPassword({ password, ...user }) {
    return user;
}

// talk to json-server
async function data(path, { method = 'GET', body } = {}) {
    const res = await fetch(DATA_URL + path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) throw new Error(`json-server answered ${res.status}`);
    return res.json();
}

function readBody(req) {
    return new Promise((resolve) => {
        let raw = '';
        req.on('data', (chunk) => (raw += chunk));
        req.on('end', () => {
            try {
                resolve(raw ? JSON.parse(raw) : {});
            } catch {
                resolve({});
            }
        });
    });
}

// ---------- the server ----------

const server = http.createServer(async (req, res) => {
    // CORS: allow the Authorization header
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    if (req.method === 'OPTIONS') return res.writeHead(204).end(); // preflight

    const send = ([status, json]) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(json));
    };

    try {
        const route = `${req.method} ${req.url.split('?')[0]}`;
        if (route === 'POST /token/register') return send(await register(await readBody(req)));
        if (route === 'POST /token/login') return send(await login(await readBody(req)));
        if (route === 'GET /token/me') return send(await me(req.headers));
        if (route === 'GET /token/users') return send(await users(req.headers));
        if (route === 'GET /keycloak/me') return send(await keycloakMe(req.headers));
        if (route === 'GET /keycloak/admin') return send(await keycloakAdmin(req.headers));
        if (route === 'GET /health') return send([200, { ok: true }]);
        send([404, { message: 'not found' }]);
    } catch (err) {
        // json-server not running?
        send([502, { message: `data server error: ${err.message}` }]);
    }
});

server.listen(PORT, () =>
    console.log(`Auth server on http://localhost:${PORT} (data: ${DATA_URL})`),
);
