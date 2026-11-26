```ts user.service.ts
getOne(id: number): Observable<UserResponse> {
    return this._http.get<UserEntity>(`${this._url}/${id}`).pipe(
        map(UserMapper),
        catchError((err: HttpErrorResponse) => {
            // turn the HTTP error into a message the UI can show...
            const message =
                err.status === 0 ? 'API unreachable' :
                err.status === 404 ? 'user not found' :
                'something went wrong';
            // ...and throw it again: the component still gets the error
            return throwError(() => new Error(message));
        }),
    );
}
```

```ts error.interceptor.ts (every request)
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
    next(req).pipe(
        catchError((err: HttpErrorResponse) => {
            if (err.status === 401) inject(AuthService).logout();
            return throwError(() => err);
        }),
    );
// app.config.ts: provideHttpClient(withInterceptors([errorInterceptor]))
```

```ts status cheat sheet
// 0    → never reached a server: API down, wrong URL/port, CORS (see the console)
// 400  → bad request (validation)       401 → not logged in / bad token
// 403  → logged in, not allowed         404 → not found
// 409  → conflict (already exists)      500 → the server crashed
```
