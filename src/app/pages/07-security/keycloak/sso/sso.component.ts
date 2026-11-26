import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '@env/environment';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { KeycloakStatusComponent } from '../status/keycloak-status.component';
import social from './snippets/social.md';
import socialRealm from './snippets/social-realm.md';
import account from './snippets/account.md';
import theme from './snippets/theme.md';

@Component({
    imports: [CodeSnippetComponent, RouterLink, KeycloakStatusComponent],
    selector: 'app-keycloak-sso',
    templateUrl: './sso.component.html',
})
export class KeycloakSsoComponent {
    protected readonly snippets = { social, socialRealm, account, theme };
    protected readonly _kc = inject(KeycloakAuthService);

    // the account console: another app of the same realm
    protected readonly _accountUrl = `${environment.keycloak.url}/realms/${environment.keycloak.realm}/account`;

    // a Keycloak page for one task, then back here
    protected requiredAction(action: 'UPDATE_PASSWORD' | 'CONFIGURE_TOTP' | 'UPDATE_PROFILE') {
        void this._kc.keycloak.login({ redirectUri: location.href, action });
    }
}
