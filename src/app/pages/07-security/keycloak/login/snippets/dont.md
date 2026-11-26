```ts ❌ your own login form
// "Direct access grants" (password grant): Angular sends the password to Keycloak itself.
// Deprecated in OAuth 2.1: no MFA, no social login, no SSO, and your app touches passwords.
this._http.post(`${url}/realms/cheatsheet/protocol/openid-connect/token`, {
    grant_type: 'password',
    client_id: 'angular-cheatsheet',
    username,
    password, // 👎
});
```

```ts ✔ the redirect
// Keycloak shows its page (theme it to look like your app: SSO page).
// MFA, "forgot password", "remember me", Google login: all for free.
this._keycloak.login();
```
