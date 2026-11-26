```bash folder
keycloak/themes/cheatsheet/
├── login/
│   ├── theme.properties          # parent theme + your CSS
│   ├── resources/css/login.css   # your colors, logo
│   ├── resources/img/logo.svg
│   └── messages/messages_en.properties   # change any text ("Sign in to your account")
├── account/   (optional)
└── email/     (optional: the "verify your email" / "reset password" mails)
```

```bash login/theme.properties
# start from Keycloak's default login theme, add one CSS file
parent=keycloak.v2
import=common/keycloak
styles=css/styles.css css/login.css
```

```css login/resources/css/login.css
:root {
    --pf-v5-global--primary-color--100: #dd0031; /* Angular red buttons */
}
.pf-v5-c-login__main-header {
    background: url('../img/logo.svg') no-repeat center top / 120px;
    padding-top: 90px;
}
```

```yaml docker-compose.yml
services:
    keycloak:
        # ...
        volumes:
            - ./themes/cheatsheet:/opt/keycloak/themes/cheatsheet
# then: Realm settings → Themes → Login theme: cheatsheet
# (or "loginTheme": "cheatsheet" in realm-export.json)
# start-dev disables the theme cache: refresh the page to see a change
```
