```json realm-export.json (add to the realm)
{
    "identityProviders": [
        {
            "alias": "github",
            "providerId": "github",
            "enabled": true,
            "trustEmail": true,
            "firstBrokerLoginFlowAlias": "first broker login",
            "config": {
                "clientId": "${GITHUB_CLIENT_ID}",
                "clientSecret": "${GITHUB_CLIENT_SECRET}",
                "defaultScope": "user:email"
            }
        }
    ]
}
```

```yaml docker-compose.yml (the secrets come from the environment)
services:
    keycloak:
        # ...
        environment:
            KC_BOOTSTRAP_ADMIN_USERNAME: admin
            KC_BOOTSTRAP_ADMIN_PASSWORD: admin
            # ${VAR} in the realm file is replaced on import (Keycloak 17+)
            GITHUB_CLIENT_ID: ${GITHUB_CLIENT_ID}
            GITHUB_CLIENT_SECRET: ${GITHUB_CLIENT_SECRET}
```

```bash .env (next to docker-compose.yml, NEVER in git)
GITHUB_CLIENT_ID=Iv1.0123456789abcdef
GITHUB_CLIENT_SECRET=0123456789abcdef0123456789abcdef01234567
```
