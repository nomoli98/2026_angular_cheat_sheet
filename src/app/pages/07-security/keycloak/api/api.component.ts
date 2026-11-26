import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '@env/environment';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { KeycloakStatusComponent } from '../status/keycloak-status.component';
import interceptor from './snippets/interceptor.md';
import servers from './snippets/servers.md';
import refresh from './snippets/refresh.md';

interface CallResult {
    label: string;
    ok: boolean;
    text: string;
}

// the 4 protected routes: 2 servers × (any user, admin only)
const ENDPOINTS = {
    authMe: `${environment.authUrl}/keycloak/me`,
    authAdmin: `${environment.authUrl}/keycloak/admin`,
    joseMe: `${environment.keycloakApiUrl}/me`,
    joseAdmin: `${environment.keycloakApiUrl}/admin`,
};
type Endpoint = keyof typeof ENDPOINTS;

@Component({
    imports: [CodeSnippetComponent, RouterLink, JsonPipe, KeycloakStatusComponent],
    selector: 'app-keycloak-api',
    templateUrl: './api.component.html',
})
export class KeycloakApiComponent {
    protected readonly snippets = { interceptor, servers, refresh };
    protected readonly _kc = inject(KeycloakAuthService);
    protected readonly _endpoints = ENDPOINTS;

    // the HttpClient of keycloak.routes.ts: includeBearerTokenInterceptor adds the token
    private readonly _http = inject(HttpClient);

    protected readonly _calls = signal<CallResult[]>([]); // newest first

    // the claims an API looks at
    protected readonly _claims = computed(() => {
        const t = this._kc.tokenParsed();
        if (!t) return null;
        return {
            iss: t.iss,
            aud: t.aud,
            azp: t.azp,
            sub: t.sub,
            preferred_username: t.preferred_username,
            realm_access: t.realm_access,
            exp: t.exp,
        };
    });

    private readonly _now = signal(Date.now());
    protected readonly _secondsLeft = computed(() => {
        const exp = this._kc.tokenParsed()?.exp;
        return exp ? Math.max(0, Math.round(exp - this._now() / 1000)) : 0;
    });

    constructor() {
        const timer = setInterval(() => this._now.set(Date.now()), 1000);
        inject(DestroyRef).onDestroy(() => clearInterval(timer));
    }

    // 1. normal: HttpClient, the interceptor adds the token
    async call(endpoint: Endpoint) {
        const url = ENDPOINTS[endpoint];
        await this._record(`GET ${url}`, () => firstValueFrom(this._http.get(url)));
    }

    // 2. no token: fetch() skips Angular's interceptors
    async callWithoutToken() {
        const url = ENDPOINTS.joseMe;
        await this._record(`GET ${url} without a token`, () => this._fetch(url));
    }

    // 3. "admin" added to the payload, old signature
    async callWithTamperedToken() {
        const [header, , signature] = (this._kc.token() ?? '').split('.');
        const payload = { ...this._kc.tokenParsed(), realm_access: { roles: ['user', 'admin'] } };
        const forged = `${header}.${base64url(JSON.stringify(payload))}.${signature}`;
        const url = ENDPOINTS.joseAdmin;
        await this._record(`GET ${url} with a modified token (+admin)`, () =>
            this._fetch(url, forged),
        );
    }

    async refreshNow() {
        await this._kc.keycloak.updateToken(-1).catch(() => this._kc.keycloak.clearToken());
    }

    private async _fetch(url: string, token?: string): Promise<unknown> {
        const res = await fetch(url, {
            headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        const body = await res.json();
        if (!res.ok) throw new HttpErrorResponse({ status: res.status, error: body, url });
        return body;
    }

    private async _record(label: string, request: () => Promise<unknown>) {
        let result: CallResult;
        try {
            const body = (await request()) as {
                server?: string;
                username?: string;
                secret?: string;
            };
            const extra = body.secret ? `, "${body.secret}"` : '';
            result = { label, ok: true, text: `200 OK: ${body.username} (${body.server})${extra}` };
        } catch (err) {
            result = { label, ok: false, text: describe(err) };
        }
        this._calls.update((list) => [result, ...list].slice(0, 6));
    }
}

function describe(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
        if (err.status === 0)
            return 'server not reachable (npm run api:auth / npm run api:keycloak?)';
        const message = (err.error as { message?: string } | null)?.message ?? err.message;
        return `${err.status} ${message}`;
    }
    if (err instanceof TypeError) return 'server not reachable (npm run api:keycloak?)';
    return err instanceof Error ? err.message : 'unknown error';
}

function base64url(text: string): string {
    return btoa(text).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
}
