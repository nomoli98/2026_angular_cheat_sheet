import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import Keycloak from 'keycloak-js';
import { keycloakRoleGuard } from './keycloak-role.guard';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';

describe('keycloakRoleGuard', () => {
    const url = '/security/keycloak/roles/admin-area';
    const route = { data: { roles: ['admin'] } } as unknown as ActivatedRouteSnapshot;

    // what createAuthGuard reads from keycloak-js
    const keycloak = {
        authenticated: false,
        realmAccess: { roles: [] as string[] },
        resourceAccess: {},
        login: vi.fn(async () => undefined),
    };
    const kcService = { init: vi.fn(async () => true) };

    const runGuard = () =>
        TestBed.runInInjectionContext(() =>
            keycloakRoleGuard(route, { url } as RouterStateSnapshot),
        ) as Promise<boolean | UrlTree>;

    beforeEach(() => {
        vi.clearAllMocks();
        kcService.init.mockResolvedValue(true);
        keycloak.authenticated = false;
        keycloak.realmAccess.roles = [];
        TestBed.configureTestingModule({
            providers: [
                { provide: Keycloak, useValue: keycloak },
                { provide: KeycloakAuthService, useValue: kcService },
            ],
        });
    });

    it('lets an admin in (after waiting for init)', async () => {
        keycloak.authenticated = true;
        keycloak.realmAccess.roles = ['user', 'admin'];

        expect(await runGuard()).toBe(true);
        expect(kcService.init).toHaveBeenCalled();
    });

    it('sends a simple user to the roles page, saying what was blocked', async () => {
        keycloak.authenticated = true;
        keycloak.realmAccess.roles = ['user'];

        const result = (await runGuard()) as UrlTree;

        expect(result.toString()).toBe(
            '/security/keycloak/roles?forbidden=%2Fsecurity%2Fkeycloak%2Froles%2Fadmin-area',
        );
    });

    it('sends a logged-out user to the Keycloak login page, coming back to the URL', async () => {
        expect(await runGuard()).toBe(false);
        expect(keycloak.login).toHaveBeenCalledWith({ redirectUri: location.origin + url });
    });

    it('Keycloak down: no redirect to a dead login page', async () => {
        kcService.init.mockResolvedValue(false);

        const result = (await runGuard()) as UrlTree;

        expect(result.queryParams).toEqual({ forbidden: url, down: 'true' });
        expect(keycloak.login).not.toHaveBeenCalled();
    });
});
