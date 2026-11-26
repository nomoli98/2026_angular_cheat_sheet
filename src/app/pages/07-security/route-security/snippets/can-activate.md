```ts role.guard.ts
// core/guards/role.guard.ts: one guard for every role
export const roleGuard: CanActivateFn = (route, state) => {
    const user = inject(AuthService).currentUser();
    const router = inject(Router);

    if (!user) {
        // logged out → login, then come back
        return router.createUrlTree(['/security/auth-service'], {
            queryParams: { returnUrl: state.url },
        });
    }

    const roles = (route.data['roles'] as RoleEnum[] | undefined) ?? [];
    if (roles.length === 0 || roles.includes(user.role)) return true; // ✅ open

    // wrong role → a page that explains (NOT protected by this guard)
    return router.createUrlTree(['/security/route-security'], {
        queryParams: { forbidden: state.url },
    });
};
```

```ts route-security.routes.ts
{
    path: 'role-area',
    canActivate: [roleGuard],
    data: { roles: [RoleEnum.ADMIN] }, // who may enter
    runGuardsAndResolvers: 'always',   // re-run even when the URL did not change
    loadComponent: () => import('./role-area/role-area.component').then((m) => m.RoleAreaComponent),
},
```

```ts role-area.component.ts
// route data also arrives as an input (withComponentInputBinding)
readonly roles = input<RoleEnum[]>([]);
```
