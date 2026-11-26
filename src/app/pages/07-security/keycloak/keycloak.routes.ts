import { Routes } from '@angular/router';
import { provideLazyKeycloak } from '@core/providers/keycloak.providers';
import { keycloakRoleGuard } from '@core/guards/keycloak-role.guard';

// OPTIONAL add-on (KEYCLOAK.md): /security/keycloak/...
// Keycloak only exists under this route: its providers + its own HttpClient
export const routes: Routes = [
    {
        path: '',
        providers: provideLazyKeycloak(),
        children: [
            { path: '', redirectTo: 'setup', pathMatch: 'full' },
            {
                path: 'setup',
                title: 'Keycloak: setup',
                loadComponent: () =>
                    import('./setup/setup.component').then((m) => m.KeycloakSetupComponent),
            },
            {
                path: 'login',
                title: 'Keycloak: login / register',
                loadComponent: () =>
                    import('./login/login.component').then((m) => m.KeycloakLoginComponent),
            },
            {
                // not protected: keycloakRoleGuard redirects here
                path: 'roles',
                title: 'Keycloak: roles + guards',
                loadComponent: () =>
                    import('./roles/roles.component').then((m) => m.KeycloakRolesComponent),
            },
            {
                path: 'roles/admin-area',
                title: 'Keycloak: admin area',
                canActivate: [keycloakRoleGuard],
                data: { roles: ['admin'] }, // realm roles needed
                loadComponent: () =>
                    import('./roles/admin-area/admin-area.component').then(
                        (m) => m.KeycloakAdminAreaComponent,
                    ),
            },
            {
                path: 'api',
                title: 'Keycloak: token to API',
                loadComponent: () =>
                    import('./api/api.component').then((m) => m.KeycloakApiComponent),
            },
            {
                path: 'sso',
                title: 'Keycloak: SSO, social, account',
                loadComponent: () =>
                    import('./sso/sso.component').then((m) => m.KeycloakSsoComponent),
            },
        ],
    },
];
