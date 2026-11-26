```ts keycloak.routes.ts
// providers on a route = only for this part of the app
export const routes: Routes = [
    {
        path: '',
        providers: provideLazyKeycloak(),
        children: [
            { path: 'setup', loadComponent: () => import('./setup/setup.component') /* ... */ },
            {
                path: 'roles/admin-area',
                canActivate: [keycloakRoleGuard],
                data: { roles: ['admin'] },
                loadComponent: () => import('./roles/admin-area/admin-area.component') /* ... */,
            },
        ],
    },
];
```

```ts keycloak.providers.ts
export function provideLazyKeycloak(): (Provider | EnvironmentProviders)[] {
    return [
        // what keycloak-angular injects
        { provide: Keycloak, useFactory: () => inject(KeycloakAuthService).keycloak },
        { provide: KEYCLOAK_EVENT_SIGNAL, useFactory: () => inject(KeycloakAuthService).events },
        {
            provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
            useValue: KEYCLOAK_TOKEN_URLS.map((urlPattern) =>
                createInterceptorCondition<IncludeBearerTokenCondition>({ urlPattern }),
            ),
        },
        // its own HttpClient: the token-version interceptor is not in it
        provideHttpClient(withFetch(), withInterceptors([includeBearerTokenInterceptor])),
    ];
}
```

```ts keycloak-auth.service.ts
@Service()
export class KeycloakAuthService {
    readonly keycloak = new Keycloak(environment.keycloak); // (via KEYCLOAK_FACTORY for tests)
    readonly events = createKeycloakSignal(this.keycloak); // callbacks → signal

    init(): Promise<boolean> {
        this._init ??= this._start(); // once
        return this._init;
    }

    private async _start(): Promise<boolean> {
        // fail fast: is /realms/cheatsheet/.well-known/openid-configuration there? (3 s)
        if (await this._reachable()) {
            this._status.set('down');
            return false;
        }

        await this.keycloak.init({
            onLoad: 'check-sso',
            silentCheckSsoRedirectUri: `${location.origin}/silent-check-sso.html`,
            pkceMethod: 'S256',
        });
        this._status.set('up');
        return true;
    }
}
```
