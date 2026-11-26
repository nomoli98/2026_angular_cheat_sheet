import { Component, inject } from '@angular/core';
import { environment } from '@env/environment';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';

// top of every Keycloak page: starts Keycloak, says if it's running and who is logged in
@Component({
    selector: 'app-keycloak-status',
    templateUrl: './keycloak-status.component.html',
})
export class KeycloakStatusComponent {
    protected readonly _kc = inject(KeycloakAuthService);
    protected readonly _url = environment.keycloak.url;

    constructor() {
        void this._kc.init(); // once for the app, the next pages reuse it
    }
}
