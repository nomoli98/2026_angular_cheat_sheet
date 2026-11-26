```ts admin-match.guard.ts
// core/guards/admin-match.guard.ts
// false = "this route does not exist for you" → the router tries the next one
export const adminMatchGuard: CanMatchFn = () => isAdmin(inject(AuthService).currentUser());
```

```ts route-security.routes.ts
// same path twice: the FIRST route that matches wins
{
    path: 'match',
    canMatch: [adminMatchGuard], // admins only
    loadComponent: () =>
        import('./match/admin-match/admin-match.component').then((m) => m.AdminMatchComponent),
},
{
    path: 'match', // everybody else
    loadComponent: () =>
        import('./match/user-match/user-match.component').then((m) => m.UserMatchComponent),
},
```

```ts lazy feature
// canMatch false → the admin code is never even downloaded
{
    path: 'admin',
    canMatch: [adminMatchGuard],
    loadChildren: () => import('./admin/admin.routes').then((r) => r.routes),
},
```
