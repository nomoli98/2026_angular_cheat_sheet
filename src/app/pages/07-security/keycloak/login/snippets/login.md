```ts login.component.ts
export class KeycloakLoginComponent {
    private readonly _keycloak = inject(Keycloak); // keycloak-js instance

    // redirects to Keycloak's login page, comes back to redirectUri
    login() {
        this._keycloak.login({ redirectUri: window.location.href });
    }

    // same page, "Register" tab open (realm setting: User registration ON)
    register() {
        this._keycloak.register({ redirectUri: window.location.href });
    }

    // ends the Keycloak session (all apps of the realm), then back to redirectUri
    logout() {
        this._keycloak.logout({ redirectUri: window.location.origin });
    }
}
```

```html login.component.html
@if (keycloak.authenticated) {
<p>Hello {{ keycloak.tokenParsed?.['preferred_username'] }}</p>
<button (click)="logout()">Log out</button>
} @else {
<button (click)="login()">Log in</button>
<button (click)="register()">Create an account</button>
}
```

```ts login options
this._keycloak.login({
    redirectUri: window.location.href, // where to come back (must match "Valid redirect URIs")
    loginHint: 'bob@email.bob', // pre-fills the username field
    prompt: 'login', // ask the password again, even with a session
    locale: 'fr', // login page language (realm: Internationalization ON)
    idpHint: 'github', // skip Keycloak's page, go straight to GitHub (SSO page)
    action: 'UPDATE_PASSWORD', // "change my password" page, then back
});
```

```ts reading the user
// from the tokens (no request): fast, always there
const id = this._keycloak.idTokenParsed; // WHO: sub, preferred_username, email, name
const access = this._keycloak.tokenParsed; // WHAT: realm_access.roles, resource_access, aud, exp

// from Keycloak's account API (1 request): firstName, lastName, attributes
const profile = await this._keycloak.loadUserProfile();
```
