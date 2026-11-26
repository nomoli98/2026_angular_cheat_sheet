```bash by hand (admin console)
# http://localhost:8080 → log in admin / admin
# 1. Realm:   top-left dropdown → Create realm → name: cheatsheet
# 2. Client:  Clients → Create client
#             Client ID: angular-cheatsheet
#             Client authentication: OFF        (public client: a browser can't keep a secret)
#             Standard flow: ON, Direct access grants: OFF
#             Valid redirect URIs:              http://localhost:4200/*
#             Valid post logout redirect URIs:  http://localhost:4200/*
#             Web origins:                      http://localhost:4200   (CORS)
#             Advanced → PKCE method: S256
# 3. Roles:   Realm roles → Create role → admin   (and "user")
#             Realm settings → User registration → Default roles → add "user"
# 4. Users:   Users → Add user → bob → Credentials → Set password (Temporary: OFF)
#             Role mapping → Assign role → admin
# 5. Login:   Realm settings → Login → User registration ON, Forgot password ON, Remember me ON
# 6. API audience: Clients → angular-cheatsheet → Client scopes → angular-cheatsheet-dedicated
#             → Add mapper → By configuration → Audience → Included Custom Audience: cheatsheet-api
# 7. Save it: Realm settings → Action (top right) → Partial export
```

```json keycloak/realm-export.json (imported on start)
{
    "realm": "cheatsheet",
    "registrationAllowed": true,
    "resetPasswordAllowed": true,
    "rememberMe": true,
    "accessTokenLifespan": 300,
    "roles": {
        "realm": [{ "name": "user" }, { "name": "admin" }],
        "client": { "angular-cheatsheet": [{ "name": "editor" }] }
    },
    "clients": [
        {
            "clientId": "angular-cheatsheet",
            "publicClient": true,
            "standardFlowEnabled": true,
            "directAccessGrantsEnabled": false,
            "redirectUris": ["http://localhost:4200/*"],
            "webOrigins": ["http://localhost:4200"],
            "attributes": {
                "pkce.code.challenge.method": "S256",
                "post.logout.redirect.uris": "http://localhost:4200/*"
            },
            "protocolMappers": [
                {
                    "name": "audience cheatsheet-api",
                    "protocolMapper": "oidc-audience-mapper",
                    "config": {
                        "included.custom.audience": "cheatsheet-api",
                        "access.token.claim": "true"
                    }
                }
            ]
        }
    ],
    "users": [
        {
            "username": "bob",
            "email": "bob@email.bob",
            "credentials": [{ "type": "password", "value": "BobIsTheBest99#", "temporary": false }],
            "realmRoles": ["default-roles-cheatsheet", "admin"]
        }
    ]
}
```
