import { inject } from '@angular/core';
import { CanMatchFn } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { isAdmin } from '@core/controllers/permissions';

// false = "this route does not exist for you": the router tries the next route with the same path
// (no redirect here, or the next route is never tried)
export const adminMatchGuard: CanMatchFn = () => isAdmin(inject(AuthService).currentUser());
