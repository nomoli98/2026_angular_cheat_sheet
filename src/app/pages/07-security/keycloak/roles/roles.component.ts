import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HasRolesDirective } from 'keycloak-angular';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { KeycloakStatusComponent } from '../status/keycloak-status.component';
import guard from './snippets/guard.md';
import directive from './snippets/directive.md';

@Component({
    imports: [CodeSnippetComponent, RouterLink, HasRolesDirective, KeycloakStatusComponent],
    selector: 'app-keycloak-roles',
    templateUrl: './roles.component.html',
})
export class KeycloakRolesComponent {
    protected readonly snippets = { guard, directive };
    protected readonly _kc = inject(KeycloakAuthService);

    // ?forbidden=/security/keycloak/roles/admin-area (&down=true) set by keycloakRoleGuard
    readonly forbidden = input<string>();
    readonly down = input<string>();
}
