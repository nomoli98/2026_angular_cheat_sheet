```bash terminal
npm install keycloak-angular keycloak-js
```

```ts app.config.ts (a real app)
import {
    provideKeycloak,
    withAutoRefreshToken,
    AutoRefreshTokenService,
    UserActivityService,
    INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
    includeBearerTokenInterceptor,
    createInterceptorCondition,
    IncludeBearerTokenCondition,
} from 'keycloak-angular';

const apiCondition = createInterceptorCondition<IncludeBearerTokenCondition>({
    urlPattern: /^(http:\/\/localhost:3002)(\/.*)?$/i, // ONLY your API gets the token
});

export const appConfig: ApplicationConfig = {
    providers: [
        provideKeycloak({
            config: environment.keycloak, // { url, realm, clientId }
            initOptions: {
                onLoad: 'check-sso', // logged in if a session exists, no forced redirect
                silentCheckSsoRedirectUri: window.location.origin + '/silent-check-sso.html',
                pkceMethod: 'S256',
            },
            features: [
                withAutoRefreshToken({ onInactivityTimeout: 'logout', sessionTimeout: 60_000 }),
            ],
            providers: [AutoRefreshTokenService, UserActivityService],
        }),
        { provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG, useValue: [apiCondition] },
        provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
        provideRouter(routes),
    ],
};
```

```ts environment.ts
export const environment = {
    keycloak: {
        url: 'http://localhost:8080', // real app: https://auth.your-domain.com
        realm: 'cheatsheet',
        clientId: 'angular-cheatsheet',
    },
};
```

```html public/silent-check-sso.html
<!doctype html>
<html>
    <body>
        <script>
            parent.postMessage(location.href, location.origin);
        </script>
    </body>
</html>
```

```ts any component
import Keycloak from 'keycloak-js';

export class HeaderComponent {
    private readonly _keycloak = inject(Keycloak); // the instance made by provideKeycloak

    protected readonly name = this._keycloak.tokenParsed?.['preferred_username'];
    protected login() {
        this._keycloak.login();
    }
    protected logout() {
        this._keycloak.logout({ redirectUri: window.location.origin });
    }
}
```
