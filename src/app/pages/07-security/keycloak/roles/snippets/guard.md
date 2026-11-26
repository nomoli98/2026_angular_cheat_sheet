```ts keycloak-role.guard.ts
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';

// createAuthGuard reads Keycloak for you and passes { authenticated, grantedRoles, keycloak }
export const keycloakRoles = createAuthGuard<CanActivateFn>(
    async (route, state, { authenticated, grantedRoles, keycloak }: AuthGuardData) => {
        const router = inject(Router); // before any await

        // logged out → Keycloak's login page, then back here
        if (!authenticated) {
            await keycloak.login({ redirectUri: window.location.origin + state.url });
            return false;
        }

        // the route says which realm roles: data: { roles: ['admin'] }
        const roles = (route.data['roles'] as string[] | undefined) ?? [];
        if (roles.every((role) => grantedRoles.realmRoles.includes(role))) return true;

        // client roles: grantedRoles.resourceRoles['angular-cheatsheet']
        return router.createUrlTree(['/security/keycloak/roles'], {
            queryParams: { forbidden: state.url },
        });
    },
);
```

```ts routes
{
    path: 'roles/admin-area',
    canActivate: [keycloakRoleGuard], // with provideKeycloak: canActivate: [keycloakRoles]
    data: { roles: ['admin'] },
    loadComponent: () => import('./roles/admin-area/admin-area.component'),
},
```

```ts wait for init (lazy setup only)
// createAuthGuard reads keycloak.authenticated at once. With provideKeycloak, init() ran
// before the app started. Here it starts lazily, so wait for it first:
export const keycloakRoleGuard: CanActivateFn = async (route, state) => {
    const injector = inject(Injector); // inject() no longer works after an await
    const up = await inject(KeycloakAuthService).init();
    if (!up) return inject(Router).createUrlTree(['/security/keycloak/roles']); // server down
    return runInInjectionContext(injector, () => keycloakRoles(route, state));
};
```
