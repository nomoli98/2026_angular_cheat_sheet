```ts account.component.ts
// Keycloak's account console: profile, password, 2FA, sessions, linked accounts
this._keycloak.accountManagement(); // redirect
const url = this._keycloak.createAccountUrl(); // or a link: <a [href]="url">

// "required actions": a Keycloak page for one task, then back to the app
this._keycloak.login({ action: 'UPDATE_PASSWORD' }); // change my password
this._keycloak.login({ action: 'CONFIGURE_TOTP' }); // set up 2FA (Google Authenticator...)
this._keycloak.login({ action: 'UPDATE_PROFILE' }); // edit first name, last name, email
this._keycloak.login({ action: 'delete_account' }); // needs "Delete Account" enabled in the realm
```
