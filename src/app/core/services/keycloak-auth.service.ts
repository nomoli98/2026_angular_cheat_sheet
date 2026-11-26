import {
    computed,
    effect,
    inject,
    InjectionToken,
    Service,
    signal,
    untracked,
} from '@angular/core';
import Keycloak, { KeycloakTokenParsed } from 'keycloak-js';
import { createKeycloakSignal, KeycloakEventType } from 'keycloak-angular';
import { environment } from '@env/environment';

// idle → checking → up (init done) | down (not reachable, try again) | error (init failed)
export type KeycloakStatus = 'idle' | 'checking' | 'up' | 'down' | 'error';

// what Keycloak puts in its tokens (the ones we use)
export interface KeycloakClaims extends KeycloakTokenParsed {
    preferred_username?: string;
    email?: string;
    name?: string;
    given_name?: string;
    family_name?: string;
    azp?: string; // the client that asked for the token
}

// tests replace it with a fake Keycloak
export const KEYCLOAK_FACTORY = new InjectionToken<() => Keycloak>('KEYCLOAK_FACTORY', {
    providedIn: 'root',
    factory: () => () => new Keycloak(environment.keycloak),
});

// ⚠️ OPTIONAL add-on (KEYCLOAK.md). A real app uses provideKeycloak() in app.config.ts.
// Here Keycloak starts only when a /security/keycloak page asks for it, and the rest of the
// cheat sheet keeps working when the Keycloak server is not running.
@Service()
export class KeycloakAuthService {
    // one instance for the whole app (keycloak-js can only init() once)
    readonly keycloak = inject(KEYCLOAK_FACTORY)();

    // keycloak-angular: Keycloak callbacks (onReady, onAuthSuccess...) → one signal.
    // Also given to KEYCLOAK_EVENT_SIGNAL (keycloak.providers.ts) for *kaHasRoles
    readonly events = createKeycloakSignal(this.keycloak);

    private readonly _status = signal<KeycloakStatus>('idle');
    readonly status = this._status.asReadonly();
    private readonly _problem = signal<string | null>(null);
    readonly problem = this._problem.asReadonly(); // why it's down

    // keycloak-js is not reactive: re-read its fields on every event (a refresh = new token)
    readonly authenticated = computed(() => this._read(() => true) ?? false);
    readonly token = computed(() => this._read(() => this.keycloak.token ?? null));
    readonly tokenParsed = computed(() =>
        this._read(() => (this.keycloak.tokenParsed as KeycloakClaims) ?? null),
    );
    readonly idTokenParsed = computed(() =>
        this._read(() => (this.keycloak.idTokenParsed as KeycloakClaims) ?? null),
    );
    readonly realmRoles = computed(() => this.tokenParsed()?.realm_access?.roles ?? []);
    readonly clientRoles = computed(
        () => this.tokenParsed()?.resource_access?.[environment.keycloak.clientId]?.roles ?? [],
    );
    readonly username = computed(() => this.tokenParsed()?.preferred_username ?? null);

    private _init: Promise<boolean> | null = null;
    private _initCalled = false;

    constructor() {
        // access token expired (5 min in the realm) → ask a new one with the refresh token.
        // keycloak-angular can do it for you: withAutoRefreshToken() (needs provideKeycloak)
        effect(() => {
            if (this.events().type !== KeycloakEventType.TokenExpired) return;
            untracked(() => this.keycloak.updateToken(30).catch(() => this.keycloak.clearToken()));
        });
    }

    /** Starts Keycloak once. true = up. Safe to call from every page. */
    init(): Promise<boolean> {
        this._init ??= this._start();
        return this._init;
    }

    /** "Check again" after starting the server */
    retry(): Promise<boolean> {
        if (this._status() === 'down') this._init = null;
        return this.init();
    }

    hasRealmRole(role: string): boolean {
        return this.realmRoles().includes(role);
    }

    // ----- the redirects: the browser LEAVES the app, Keycloak shows its own pages -----

    login(redirectPath = location.pathname, idpHint?: string): Promise<void> {
        return this.keycloak.login({ redirectUri: location.origin + redirectPath, idpHint });
    }

    register(redirectPath = location.pathname): Promise<void> {
        return this.keycloak.register({ redirectUri: location.origin + redirectPath });
    }

    // ends the Keycloak session (SSO: every app of the realm is logged out)
    logout(redirectPath = '/security/keycloak/login'): Promise<void> {
        return this.keycloak.logout({ redirectUri: location.origin + redirectPath });
    }

    // Keycloak's own page: profile, password, sessions, linked accounts
    accountManagement(): Promise<void> {
        return this.keycloak.accountManagement();
    }

    // tracks the event signal + status, null when logged out
    private _read<T>(read: () => T): T | null {
        this.events();
        return this._status() === 'up' && this.keycloak.authenticated ? read() : null;
    }

    private async _start(): Promise<boolean> {
        this._status.set('checking');
        this._problem.set(null);

        // fail fast: keycloak.init() would wait ~10 s for a dead server
        const problem = await this._reachable();
        if (problem) {
            this._problem.set(problem);
            this._status.set('down');
            return false;
        }

        if (this._initCalled) return this._status() === 'up';
        this._initCalled = true;
        try {
            await this.keycloak.init({
                // check-sso: logged in if a Keycloak session exists, NO redirect if not
                // ('login-required' would send every visitor to the login page)
                onLoad: 'check-sso',
                silentCheckSsoRedirectUri: `${location.origin}/silent-check-sso.html`,
                pkceMethod: 'S256', // public client: PKCE instead of a secret
            });
            this._status.set('up');
            return true;
        } catch (err) {
            this._problem.set(`keycloak.init() failed: ${describe(err)}`);
            this._status.set('error'); // keycloak-js can't init twice: refresh the page
            return false;
        }
    }

    // null = OK, otherwise what's wrong
    private async _reachable(): Promise<string | null> {
        const { url, realm } = environment.keycloak;
        try {
            const res = await fetch(`${url}/realms/${realm}/.well-known/openid-configuration`, {
                signal: AbortSignal.timeout(3000),
            });
            if (res.status === 404) return `realm "${realm}" not found on ${url}`;
            if (!res.ok) return `${url} answered ${res.status}`;
            return null;
        } catch {
            return `${url} is not reachable`;
        }
    }
}

function describe(err: unknown): string {
    if (err instanceof Error) return err.message;
    if (err && typeof err === 'object' && 'error' in err) return String(err.error);
    return 'unknown error';
}
