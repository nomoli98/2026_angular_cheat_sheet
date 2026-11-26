import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { catchError, of } from 'rxjs';
import { UserService } from '@core/services/user.service';
import { UserResponse } from '@core/responses/user.response';

// loads the user BEFORE the page opens; the page gets it as input user
export const userResolver: ResolveFn<UserResponse | null> = (route) => {
    const id = Number(route.paramMap.get('id'));
    // an error would cancel the navigation: return null and let the page say "not found"
    return inject(UserService)
        .getOne(id)
        .pipe(catchError(() => of(null)));
};
