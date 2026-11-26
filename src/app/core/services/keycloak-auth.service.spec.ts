import { TestBed } from '@angular/core/testing';
import Keycloak from 'keycloak-js';
import { KEYCLOAK_FACTORY, KeycloakAuthService } from './keycloak-auth.service';

// a fake keycloak-js: createKeycloakSignal() sets its onReady / onAuthSuccess... callbacks
function fakeKeycloak() {
    return {
        init: vi.fn(async () => true),
        updateToken: vi.fn(async () => true),
        clearToken: vi.fn(),
        login: vi.fn(),
        authenticated: false as boolean,
        token: undefined as string | undefined,
        tokenParsed: undefined as Record<string, unknown> | undefined,
        idTokenParsed: undefined as Record<string, unknown> | undefined,
    } as unknown as Keycloak & {
        init: ReturnType<typeof vi.fn>;
        onAuthSuccess: () => void;
        onAuthRefreshSuccess: () => void;
        onReady: (authenticated: boolean) => void;
    };
}

describe('KeycloakAuthService', () => {
    let keycloak: ReturnType<typeof fakeKeycloak>;
    let fetchMock: ReturnType<typeof vi.fn>;
    let service: KeycloakAuthService;

    beforeEach(() => {
        keycloak = fakeKeycloak();
        fetchMock = vi.fn(async () => new Response('{}', { status: 200 }));
        vi.stubGlobal('fetch', fetchMock); // the "is Keycloak there?" check
        TestBed.configureTestingModule({
            providers: [{ provide: KEYCLOAK_FACTORY, useValue: () => keycloak }],
        });
        service = TestBed.inject(KeycloakAuthService);
    });

    afterEach(() => vi.unstubAllGlobals());

    it('Keycloak down: says why and never calls keycloak.init()', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));

        expect(await service.init()).toBe(false);
        expect(service.status()).toBe('down');
        expect(service.problem()).toContain('is not reachable');
        expect(keycloak.init).not.toHaveBeenCalled();
    });

    it('realm missing: 404 on the discovery document', async () => {
        fetchMock.mockResolvedValueOnce(new Response('', { status: 404 }));

        expect(await service.init()).toBe(false);
        expect(service.problem()).toBe('realm "cheatsheet" not found on http://localhost:8080');
    });

    it('Keycloak up: init with check-sso + PKCE', async () => {
        expect(await service.init()).toBe(true);

        expect(service.status()).toBe('up');
        expect(keycloak.init).toHaveBeenCalledWith(
            expect.objectContaining({ onLoad: 'check-sso', pkceMethod: 'S256' }),
        );
    });

    it('starts only once, whatever the number of pages asking', async () => {
        await Promise.all([service.init(), service.init(), service.init()]);

        expect(fetchMock).toHaveBeenCalledTimes(1);
        expect(keycloak.init).toHaveBeenCalledTimes(1);
    });

    it('"Check again" works once the server is started', async () => {
        fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
        await service.init();

        expect(await service.retry()).toBe(true);
        expect(service.status()).toBe('up');
    });

    it('init() failing → error (keycloak-js cannot init twice)', async () => {
        keycloak.init.mockRejectedValueOnce({ error: 'invalid client' });

        expect(await service.init()).toBe(false);
        expect(service.status()).toBe('error');
        expect(service.problem()).toContain('invalid client');
    });

    it('reads the user and roles from the token, and follows a refresh', async () => {
        await service.init();
        expect(service.authenticated()).toBe(false);

        keycloak.authenticated = true;
        keycloak.tokenParsed = {
            preferred_username: 'alice',
            realm_access: { roles: ['user'] },
            resource_access: { 'angular-cheatsheet': { roles: [] } },
        };
        keycloak.onAuthSuccess(); // keycloak-js event → signal

        expect(service.authenticated()).toBe(true);
        expect(service.username()).toBe('alice');
        expect(service.hasRealmRole('admin')).toBe(false);

        // new token (refresh): authenticated stays true, but the roles change
        keycloak.tokenParsed = {
            preferred_username: 'alice',
            realm_access: { roles: ['user', 'admin'] },
            resource_access: { 'angular-cheatsheet': { roles: ['editor'] } },
        };
        keycloak.onAuthRefreshSuccess();

        expect(service.hasRealmRole('admin')).toBe(true);
        expect(service.clientRoles()).toEqual(['editor']);
    });
});
