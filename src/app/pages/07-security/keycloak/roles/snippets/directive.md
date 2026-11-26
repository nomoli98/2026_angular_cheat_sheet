```html *kaHasRoles
<!-- client role of the app (default resource = your clientId) -->
<button *kaHasRoles="['editor']">Edit</button>

<!-- realm role: checkRealm: true -->
<a *kaHasRoles="['admin']; checkRealm: true" routerLink="admin-area">Admin area</a>

<!-- another client's roles -->
<p *kaHasRoles="['manage-account']; resource: 'account'">You can edit your account</p>
```

```ts component
import { HasRolesDirective } from 'keycloak-angular';

@Component({
    imports: [HasRolesDirective], // standalone directive
    templateUrl: './roles.component.html',
})
export class RolesComponent {
    private readonly _keycloak = inject(Keycloak);

    // in TypeScript
    protected readonly isAdmin = this._keycloak.hasRealmRole('admin');
    protected readonly isEditor = this._keycloak.hasResourceRole('editor'); // resource = clientId
}
```

```json roles in the access token
{
    "realm_access": {
        "roles": [
            "default-roles-cheatsheet",
            "offline_access",
            "uma_authorization",
            "user",
            "admin"
        ]
    },
    "resource_access": {
        "angular-cheatsheet": { "roles": ["editor"] },
        "account": { "roles": ["manage-account", "view-profile"] }
    }
}
```
