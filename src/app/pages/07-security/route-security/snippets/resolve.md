```ts user.resolver.ts
// core/resolvers/user.resolver.ts
export const userResolver: ResolveFn<UserResponse | null> = (route) => {
    const id = Number(route.paramMap.get('id'));
    return inject(UserService)
        .getOne(id)
        .pipe(catchError(() => of(null))); // an error would cancel the navigation
};
```

```ts route-security.routes.ts
{ path: 'resolved', redirectTo: 'resolved/1', pathMatch: 'full' },
{
    path: 'resolved/:id',
    resolve: { user: userResolver }, // key 'user' → input user
    loadComponent: () => import('./resolved/resolved.component').then((m) => m.ResolvedComponent),
},
```

```ts resolved.component.ts
// withComponentInputBinding(): params and resolved data become inputs
readonly id = input.required<string>();
readonly user = input<UserResponse | null>(null);
```
