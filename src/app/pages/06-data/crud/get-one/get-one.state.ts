import { HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, defer, map, of, startWith } from 'rxjs';
import { UserController } from '@core/controllers/user.controller';
import { UserResponse } from '@core/responses/user.response';

// What the page can show: one of the 3, never two at once
export type GetOneState =
    | { status: 'loading' }
    | { status: 'loaded'; user: UserResponse }
    | { status: 'error'; message: string };

export const LOADING: GetOneState = { status: 'loading' };

// id → 'loading' first, then 'loaded' or 'error'. Used inside switchMap by both components.
export function loadUser(controller: UserController, id: number): Observable<GetOneState> {
    if (!Number.isInteger(id) || id < 1) {
        return of<GetOneState>({
            status: 'error',
            message: 'the id must be a whole number above 0',
        });
    }

    return defer(() => controller.getOne(id)).pipe(
        // defer: the Promise starts on subscribe, not before
        map((user): GetOneState => ({ status: 'loaded', user })),
        catchError((err) => of<GetOneState>({ status: 'error', message: toMessage(err) })), // inside: the next id still loads
        startWith(LOADING), // shown right away, while the request runs
    );
}

function toMessage(err: unknown): string {
    if (err instanceof HttpErrorResponse) {
        if (err.status === 404) return 'user not found';
        if (err.status === 0) return 'the API is not running (npm run dev)';
        return err.message;
    }
    return err instanceof Error ? err.message : String(err); // 'forbidden' / 'unauthorized' from the controller
}
