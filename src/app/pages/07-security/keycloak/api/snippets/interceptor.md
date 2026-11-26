```ts app.config.ts
import {
    createInterceptorCondition,
    INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
    includeBearerTokenInterceptor,
    IncludeBearerTokenCondition,
} from 'keycloak-angular';

// ONLY these URLs get the token (never a CDN, never someone else's API)
const authServer = createInterceptorCondition<IncludeBearerTokenCondition>({
    urlPattern: /^http:\/\/localhost:3001\/keycloak(\/.*)?$/i,
});
const keycloakApi = createInterceptorCondition<IncludeBearerTokenCondition>({
    urlPattern: /^http:\/\/localhost:3002(\/.*)?$/i,
    httpMethods: ['GET', 'POST', 'PUT', 'DELETE'], // optional
});

export const appConfig: ApplicationConfig = {
    providers: [
        provideKeycloak({/* ... */}),
        { provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG, useValue: [authServer, keycloakApi] },
        provideHttpClient(withInterceptors([includeBearerTokenInterceptor])),
    ],
};
```

```ts what it does (simplified)
export const includeBearerTokenInterceptor: HttpInterceptorFn = (req, next) => {
    const condition = inject(INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG).find((c) =>
        c.urlPattern.test(req.url),
    );
    if (!condition) return next(req); // not our API: untouched

    const keycloak = inject(Keycloak);
    // updateToken(): if the access token expires in < 5 s, refresh it first
    return from(keycloak.updateToken().catch(() => false)).pipe(
        mergeMap(() =>
            keycloak.authenticated
                ? next(req.clone({ setHeaders: { Authorization: `Bearer ${keycloak.token}` } }))
                : next(req),
        ),
    );
};
```

```ts the service: nothing special
@Service()
export class KeycloakApiService {
    private readonly _http = inject(HttpClient);

    me() {
        return this._http.get<ApiUser>(`${environment.keycloakApiUrl}/me`); // token added for you
    }
}
```
