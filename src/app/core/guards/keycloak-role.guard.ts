import { inject, Injector, runInInjectionContext } from '@angular/core';
import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';

// keycloak-angular's way: createAuthGuard gives you { authenticated, grantedRoles, keycloak }.
// The route says which realm roles may enter: data: { roles: ['admin'] }
export const keycloakRoles = createAuthGuard<CanActivateFn>(
    async (route, state, { authenticated, grantedRoles, keycloak }: AuthGuardData) => {
        const router = inject(Router); // before any await

        // logged out → Keycloak login page, then back to this URL
        if (!authenticated) {
            await keycloak.login({ redirectUri: location.origin + state.url });
            return false;
        }

        const roles = (route.data['roles'] as string[] | undefined) ?? [];
        if (roles.every((role) => grantedRoles.realmRoles.includes(role))) return true;

        // wrong role → explain why (never the same guarded page: infinite loop)
        return router.createUrlTree(['/security/keycloak/roles'], {
            queryParams: { forbidden: state.url },
        });
    },
);

// The guard to put on routes: waits for keycloak.init() first.
// createAuthGuard reads keycloak.authenticated right away: before init it's always false.
export const keycloakRoleGuard: CanActivateFn = async (
    route,
    state,
): Promise<boolean | UrlTree> => {
    const injector = inject(Injector); // inject() no longer works after an await
    const router = inject(Router);
    const up = await inject(KeycloakAuthService).init();

    // Keycloak not running: don't redirect to a dead login page
    if (!up) {
        return router.createUrlTree(['/security/keycloak/roles'], {
            queryParams: { forbidden: state.url, down: true },
        });
    }
    return runInInjectionContext(injector, () => keycloakRoles(route, state)) as Promise<
        boolean | UrlTree
    >;
};
