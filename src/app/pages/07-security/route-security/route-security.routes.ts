import { Routes } from '@angular/router';
import { roleGuard } from '@core/guards/role.guard';
import { adminMatchGuard } from '@core/guards/admin-match.guard';
import { unsavedChangesGuard } from '@core/guards/unsaved-changes.guard';
import { userResolver } from '@core/resolvers/user.resolver';
import { RoleEnum } from '@core/enums/role.enum';

// mounted at /security/route-security (ROUTE_SECURITY.md)
export const routes: Routes = [
    {
        // not protected: roleGuard redirects here
        path: '',
        loadComponent: () =>
            import('./route-security.component').then((m) => m.RouteSecurityComponent),
    },
    {
        // canActivate: the page exists, may you open it?
        path: 'role-area',
        canActivate: [roleGuard],
        data: { roles: [RoleEnum.ADMIN] }, // read by roleGuard (and by the page as an input)
        runGuardsAndResolvers: 'always', // re-run on the navbar toggles
        loadComponent: () =>
            import('./role-area/role-area.component').then((m) => m.RoleAreaComponent),
    },
    // canMatch: same path twice, the first one that matches wins
    {
        path: 'match',
        canMatch: [adminMatchGuard], // admins only, else → try the next route
        loadComponent: () =>
            import('./match/admin-match/admin-match.component').then((m) => m.AdminMatchComponent),
    },
    {
        path: 'match', // everybody else
        loadComponent: () =>
            import('./match/user-match/user-match.component').then((m) => m.UserMatchComponent),
    },
    {
        // canDeactivate: may you LEAVE the page?
        path: 'unsaved',
        canDeactivate: [unsavedChangesGuard],
        loadComponent: () => import('./unsaved/unsaved.component').then((m) => m.UnsavedComponent),
    },
    // resolve: load the data before the page opens
    { path: 'resolved', redirectTo: 'resolved/1', pathMatch: 'full' },
    {
        path: 'resolved/:id',
        resolve: { user: userResolver }, // → input user in the component
        loadComponent: () =>
            import('./resolved/resolved.component').then((m) => m.ResolvedComponent),
    },
];
