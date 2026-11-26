```ts withAutoRefreshToken (app.config.ts)
// keycloak-angular refreshes the token when it expires, and logs out after inactivity
provideKeycloak({
    config: environment.keycloak,
    initOptions: { onLoad: 'check-sso', silentCheckSsoRedirectUri: `${location.origin}/silent-check-sso.html` },
    features: [
        withAutoRefreshToken({
            onInactivityTimeout: 'logout', // or 'login' / 'none'
            sessionTimeout: 60_000, // ms without mouse / keyboard
        }),
    ],
    providers: [AutoRefreshTokenService, UserActivityService],
}),
```

```ts by hand (this cheat sheet)
// KeycloakAuthService: TokenExpired event → refresh token → new access token
effect(() => {
    if (this.events().type !== KeycloakEventType.TokenExpired) return;
    untracked(() => this.keycloak.updateToken(30).catch(() => this.keycloak.clearToken()));
});

// updateToken(30): "refresh if it expires in less than 30 s". -1 = refresh now
await this.keycloak.updateToken(-1);
```
