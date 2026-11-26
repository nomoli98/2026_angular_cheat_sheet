# Route security: `canActivate`, `canMatch`, `canDeactivate`, `resolve`

> 📖 **Official docs:** [Route guards](https://angular.dev/guide/routing/route-guards) · [`CanMatchFn`](https://angular.dev/api/router/CanMatchFn) · [`CanDeactivateFn`](https://angular.dev/api/router/CanDeactivateFn) · [Data resolvers](https://angular.dev/guide/routing/data-resolvers)

Step 7 of the learning path. Four functions you put on a route to decide **if** it opens, **which** page opens, **if you may leave**, and **what data** it gets first.

Demo page: `/security/route-security` (needs `npm run dev`: login and the resolver call the fake API).

> ⚠️ Guards are **UX**, not security. Everything in the browser can be changed (DevTools, curl...). A guard stops people from opening a page they can't use; only the **server** protects the data (401 / 403). See [AUTHORIZATION.md](../authorization/AUTHORIZATION.md).

---

## 0. Which tool when?

| Tool            | Question                                | Runs                           | Says no →                                     | Demo             |
| --------------- | --------------------------------------- | ------------------------------ | --------------------------------------------- | ---------------- |
| `canActivate`   | may you **open** this page?             | after the route is chosen      | navigation cancelled, or redirect (`UrlTree`) | `.../role-area`  |
| `canMatch`      | does this route **exist** for you?      | while the router picks a route | the router tries the **next** route           | `.../match`      |
| `canDeactivate` | may you **leave** this page?            | when you navigate away         | you stay                                      | `.../unsaved`    |
| `resolve`       | what **data** does the page need first? | after all guards said yes      | (an error cancels the navigation)             | `.../resolved/1` |

Order on each navigation: `canMatch` → `canDeactivate` (old page) → `canActivate` → `resolve` → component created.

All four are plain **functions** (`CanActivateFn`, ...) and can use `inject()`. They return a value, a `Promise` or an `Observable`.

| Return    | Meaning                                                          |
| --------- | ---------------------------------------------------------------- |
| `true`    | go on                                                            |
| `false`   | stop (`canMatch`: try the next route)                            |
| `UrlTree` | stop **and** go there instead (`router.createUrlTree([...])`) ✅ |

> 💡 Prefer a `UrlTree` over `false` + `router.navigate()`: one clean redirect instead of two navigations racing.

---

## 1. `canActivate` + roles in `data`

Recap: `authGuard` (logged in?) → [Auth service](../auth-service/), `adminGuard` → [AUTHORIZATION.md](../authorization/AUTHORIZATION.md).

One guard per role does not scale. Put the roles on the route, write the guard once:

```ts
// core/guards/role.guard.ts
export const roleGuard: CanActivateFn = (route, state) => {
    const user = inject(AuthService).currentUser();
    const router = inject(Router);

    if (!user) {
        return router.createUrlTree(['/security/auth-service'], {
            queryParams: { returnUrl: state.url },
        });
    }

    const roles = (route.data['roles'] as RoleEnum[] | undefined) ?? [];
    if (roles.length === 0 || roles.includes(user.role)) return true;

    return router.createUrlTree(['/security/route-security'], {
        queryParams: { forbidden: state.url },
    });
};
```

```ts
// route-security.routes.ts
{
    path: 'role-area',
    canActivate: [roleGuard],
    data: { roles: [RoleEnum.ADMIN] },
    runGuardsAndResolvers: 'always',
    loadComponent: () => import('./role-area/role-area.component').then((m) => m.RoleAreaComponent),
},
```

With `withComponentInputBinding()`, the page can read the data too: `roles = input<RoleEnum[]>([])`.

### `runGuardsAndResolvers`

| Value                         | Guards / resolvers run again when...       |
| ----------------------------- | ------------------------------------------ |
| `'paramsChange'` (default)    | `:id` (path params) change                 |
| `'paramsOrQueryParamsChange'` | params or `?query` params change           |
| `'always'`                    | every navigation, even to the **same URL** |

The navbar toggles navigate to the same URL (`onSameUrlNavigation: 'reload'`). Without `'always'`, switching **Admin** off would leave you on the admin page.

---

## 2. `canMatch`: same URL, different page

```ts
// core/guards/admin-match.guard.ts
export const adminMatchGuard: CanMatchFn = () => isAdmin(inject(AuthService).currentUser());
```

```ts
{ path: 'match', canMatch: [adminMatchGuard], loadComponent: () => /* AdminMatchComponent */ },
{ path: 'match', loadComponent: () => /* UserMatchComponent */ }, // everybody else
```

- `false` = "skip me": the router tries the next route with the same path. No redirect, the URL stays.
- On a lazy route (`loadChildren` / `loadComponent`): no → the code is **not downloaded**.
- Nothing else matches → the `**` route (404 page) or `NG04002: Cannot match any routes`.

---

## 3. `canDeactivate`: unsaved changes

```ts
// core/guards/unsaved-changes.guard.ts
export interface HasUnsavedChanges {
    hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) =>
    !component.hasUnsavedChanges() || confirm('You have unsaved changes. Leave this page anyway?');
```

```ts
// the page: the dirty flag is a computed() signal
export class UnsavedComponent implements HasUnsavedChanges {
    protected readonly draft = signal<Draft>(EMPTY);
    protected readonly saved = signal<Draft>(EMPTY);
    protected readonly dirty = computed(() => /* draft !== saved */);

    hasUnsavedChanges(): boolean {
        return this.dirty();
    }
}
```

```ts
{ path: 'unsaved', canDeactivate: [unsavedChangesGuard], loadComponent: ... },
```

- The guard gets the **component** being left as its first argument.
- F5 / closing the tab is not a router navigation: the guard does not run. Use a `beforeunload` listener for that.

---

## 4. `resolve`: load data before the page

```ts
// core/resolvers/user.resolver.ts
export const userResolver: ResolveFn<UserResponse | null> = (route) => {
    const id = Number(route.paramMap.get('id'));
    return inject(UserService)
        .getOne(id)
        .pipe(catchError(() => of(null)));
};
```

```ts
{ path: 'resolved', redirectTo: 'resolved/1', pathMatch: 'full' },
{ path: 'resolved/:id', resolve: { user: userResolver }, loadComponent: ... },
```

```ts
// resolved.component.ts: the key 'user' → input user, :id → input id
readonly id = input.required<string>();
readonly user = input<UserResponse | null>(null);
```

| Resolver                                    | `httpResource()` in the component      |
| ------------------------------------------- | -------------------------------------- |
| page opens with the data ready              | page opens at once, shows a spinner    |
| nothing moves while it loads (feels frozen) | loading / error states in the template |
| error → navigation cancelled (catch it!)    | error → `error()` signal               |
| good for small, fast, **required** data     | good for everything else               |

---

## 5. Test a guard

```ts
const runGuard = (data: Data) =>
    TestBed.runInInjectionContext(() =>
        roleGuard({ data } as ActivatedRouteSnapshot, { url: '/x' } as RouterStateSnapshot),
    );

it('sends Alice to the overview with ?forbidden', () => {
    currentUser.set(alice);
    expect((runGuard({ roles: [RoleEnum.ADMIN] }) as UrlTree).toString()).toBe(
        '/security/route-security?forbidden=%2Fx',
    );
});
```

Same pattern as `core/guards/admin.guard.spec.ts`.

---

## 🐛 Troubleshooting

### Infinite redirect / the page freezes

The guard redirects to a page protected by the **same** guard. Redirect to an unprotected page (here: the overview, which has no guard).

### `NG0203: inject() must be called from an injection context`

`inject()` is called inside a callback (`subscribe`, `setTimeout`, `.pipe(map(...))`). Call it at the top of the guard function. In tests: `TestBed.runInInjectionContext()`.

### `NG04002: Cannot match any routes`

Every `canMatch` said no and there is no fallback route with the same path (or no `**` route).

### The toggle changed my role but the page stayed

Add `runGuardsAndResolvers: 'always'` on the route. `canMatch` runs on every navigation anyway.

### My `user` input is always `undefined`

The `resolve` key and the input name differ, or `withComponentInputBinding()` is missing in `app.config.ts`.

### The link does nothing and there is no error

A resolver threw (API down, 404): the navigation was cancelled silently. Add `catchError(() => of(null))`.

### `canDeactivate` never asks

The component doesn't have `hasUnsavedChanges()`, or `dirty` is a plain boolean that never updates. Use a `computed()` signal.

---

**Next:** [XSS](../xss/XSS.md)
