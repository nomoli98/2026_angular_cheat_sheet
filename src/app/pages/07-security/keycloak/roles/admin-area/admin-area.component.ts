import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';

// behind keycloakRoleGuard + data: { roles: ['admin'] }
@Component({
    imports: [RouterLink],
    selector: 'app-keycloak-admin-area',
    template: `
        <h2>Keycloak admin area</h2>
        <div class="alert alert-success">
            Welcome <strong>{{ _kc.username() }}</strong>: <code>keycloakRoleGuard</code> let you in
            because your access token has the realm role <code>admin</code>.
        </div>
        <p>
            Log out and come back: the guard sends you to Keycloak's login page, then back here.
            <a routerLink="/security/keycloak/roles">← Roles + guards</a>
        </p>
    `,
})
export class KeycloakAdminAreaComponent {
    protected readonly _kc = inject(KeycloakAuthService);
}
