```ts auth.guard.ts
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';

// logged in → open, else → login + ?returnUrl
export const authGuard: CanActivateFn = (_route, state) => {
    const auth = inject(AuthService);
    if (auth.currentUser()) return true;

    return inject(Router).createUrlTree(['/security/auth-service'], {
        queryParams: { returnUrl: state.url },
    });
};
```

```ts security.routes.ts
// pages/07-security/security.routes.ts → /security/...
// NOT protected (loop)
export const routes: Routes = [
    {
        path: 'auth-service',
        loadComponent: () =>
            import('./auth-service/auth-service.component').then((m) => m.AuthServiceComponent),
    },
];
```

```ts crud.routes.ts
// pages/06-data/crud/crud.routes.ts → /data/crud/...
export const routes: Routes = [
    {
        // protects every child
        path: '',
        canActivate: [authGuard],
        // re-run on same URL
        runGuardsAndResolvers: 'always',
        children: [
            {
                path: 'get-all',
                loadComponent: () =>
                    import('./get-all/get-all.component').then((m) => m.GetAllComponent),
            },
        ],
    },
];
```

```ts auth-service.component.ts
export class AuthServiceComponent {
    protected readonly auth = inject(AuthService);
    private readonly _router = inject(Router);

    // ?returnUrl, set by the guard
    readonly returnUrl = input<string>();

    constructor() {
        // logged in → go back
        effect(() => {
            const url = this.returnUrl();
            if (this.auth.currentUser() && url) this._router.navigateByUrl(url);
        });
    }
}
```
