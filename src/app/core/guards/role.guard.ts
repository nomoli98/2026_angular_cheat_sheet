import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { RoleEnum } from '@core/enums/role.enum';

// one guard for every role: the route says who may enter in data: { roles: [...] }
export const roleGuard: CanActivateFn = (route, state) => {
    const user = inject(AuthService).currentUser();
    const router = inject(Router);

    // logged out → login, then come back
    if (!user) {
        return router.createUrlTree(['/security/auth-service'], {
            queryParams: { returnUrl: state.url },
        });
    }

    // no roles on the route → logged in is enough
    const roles = (route.data['roles'] as RoleEnum[] | undefined) ?? [];
    if (roles.length === 0 || roles.includes(user.role)) return true;

    // wrong role → explain why (never back to the same guarded page: infinite loop)
    return router.createUrlTree(['/security/route-security'], {
        queryParams: { forbidden: state.url },
    });
};
