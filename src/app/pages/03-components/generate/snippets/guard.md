```bash command
ng g guard core/guards/auth                            # asks which interface(s)
ng g guard core/guards/auth --implements CanActivate   # auth-guard.ts
ng g guard core/guards/unsaved --implements CanDeactivate
ng g guard core/guards/admin --implements CanActivate --implements CanMatch
ng g guard core/guards/auth --type-separator=.         # auth.guard.ts
ng g guard core/guards/auth --functional=false         # old class-based guard
# --implements: CanActivate | CanActivateChild | CanDeactivate | CanMatch
```

```ts auth-guard.ts
import { CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
    return true;
};
```

```ts unsaved-guard.ts (CanDeactivate)
import { CanDeactivateFn } from '@angular/router';

export const unsavedGuard: CanDeactivateFn<unknown> = (
    component,
    currentRoute,
    currentState,
    nextState,
) => {
    return true;
};
```

```ts auth-guard.ts (--functional=false)
import { Injectable } from '@angular/core';
import {
    ActivatedRouteSnapshot,
    CanActivate,
    GuardResult,
    MaybeAsync,
    RouterStateSnapshot,
} from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class AuthGuard implements CanActivate {
    canActivate(
        route: ActivatedRouteSnapshot,
        state: RouterStateSnapshot,
    ): MaybeAsync<GuardResult> {
        return true;
    }
}
```
