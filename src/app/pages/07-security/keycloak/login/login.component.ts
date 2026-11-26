import { Component, computed, inject } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { KeycloakStatusComponent } from '../status/keycloak-status.component';
import login from './snippets/login.md';
import dont from './snippets/dont.md';

@Component({
    imports: [CodeSnippetComponent, RouterLink, JsonPipe, KeycloakStatusComponent],
    selector: 'app-keycloak-login',
    templateUrl: './login.component.html',
})
export class KeycloakLoginComponent {
    protected readonly snippets = { login, dont };
    protected readonly _kc = inject(KeycloakAuthService);

    // the claims worth showing (the id token says WHO)
    protected readonly _who = computed(() => {
        const id = this._kc.idTokenParsed();
        if (!id) return null;
        return {
            sub: id.sub,
            preferred_username: id.preferred_username,
            email: id.email,
            name: id.name,
            expires: id.exp ? new Date(id.exp * 1000).toLocaleTimeString() : null,
        };
    });

    protected onLogin(forcePassword = false) {
        if (forcePassword) {
            void this._kc.keycloak.login({ redirectUri: location.href, prompt: 'login' });
        } else {
            void this._kc.login();
        }
    }
}
