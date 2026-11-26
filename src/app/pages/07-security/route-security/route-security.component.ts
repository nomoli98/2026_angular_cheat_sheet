import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { isAdmin } from '@core/controllers/permissions';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import canActivate from './snippets/can-activate.md';
import canMatch from './snippets/can-match.md';
import canDeactivate from './snippets/can-deactivate.md';
import resolve from './snippets/resolve.md';

@Component({
    imports: [CodeSnippetComponent, RouterLink],
    selector: 'app-route-security',
    templateUrl: './route-security.component.html',
})
export class RouteSecurityComponent {
    // page snippets
    protected readonly snippets = { canActivate, canMatch, canDeactivate, resolve };

    // ?forbidden=... set by roleGuard
    readonly forbidden = input<string>();

    private readonly _auth = inject(AuthService);
    protected readonly user = this._auth.currentUser;
    protected readonly isAdmin = computed(() => isAdmin(this.user()));
}
