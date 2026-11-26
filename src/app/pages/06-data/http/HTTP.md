# HttpClient, RxJS, `httpResource`

> 📖 **Official docs:** [HTTP client](https://angular.dev/guide/http) · [httpResource](https://angular.dev/guide/http/http-resource) · [RxJS operators](https://rxjs.dev/guide/operators)

Step 6 of the learning path. Get data from an API, show it, and handle the three states of every request: **loading**, **error**, **data**.

Demo page: `/data/http` (needs `npm run dev` for the fake API).

---

## 0. Setup (once)

```ts
// app.config.ts
provideHttpClient(withFetch(), withInterceptors([tokenInterceptor]));
```

Missing → `NullInjectorError: No provider for HttpClient`.

---

## Which tool when?

| You want to                                  | Use                           |
| -------------------------------------------- | ----------------------------- |
| **read** data and show it (GET)              | `httpResource()`              |
| **write** (POST / PUT / PATCH / DELETE)      | `HttpClient` in a service     |
| react to typing (search), combine requests   | `HttpClient` + RxJS operators |
| use an Observable in a component as a signal | `toSignal()`                  |
| `await` a call                               | `firstValueFrom()`            |

---

## 1. `httpResource()`: reading, the signal way

```ts
protected readonly id = signal(1);
protected readonly user = httpResource<UserResponse>(
    () => `${environment.apiUrl}/people/${this.id()}`,
    { parse: (raw) => UserMapper(raw as UserEntity) },
);
```

```html
@if (user.isLoading()) {
<p>Loading...</p>
} @else if (user.error()) {
<p>Could not load.</p>
} @else if (user.hasValue()) {
<h3>{{ user.value().name }}</h3>
}
```

| Signal / method | Meaning                                                                  |
| --------------- | ------------------------------------------------------------------------ |
| `value()`       | the data (`undefined` until loaded, unless `defaultValue`)               |
| `hasValue()`    | there is data (narrows the type)                                         |
| `isLoading()`   | a request is running                                                     |
| `error()`       | the error, or `undefined`                                                |
| `status()`      | `'idle' \| 'loading' \| 'reloading' \| 'resolved' \| 'error' \| 'local'` |
| `reload()`      | GET again                                                                |

- The URL function reads signals → **a new GET when they change**, the previous one is cancelled.
- Return `undefined` from the function → no request.
- Options: `parse` (map the answer), `defaultValue` (instead of `undefined`).

---

## 2. `HttpClient`: in a service

```ts
@Service()
export class UserService {
    private readonly _http = inject(HttpClient);
    private readonly _url = `${environment.apiUrl}/people`;

    getAll() {
        return this._http.get<UserEntity[]>(this._url).pipe(map((l) => l.map(UserMapper)));
    }
    getOne(id: number) {
        return this._http.get<UserEntity>(`${this._url}/${id}`).pipe(map(UserMapper));
    }
    create(body: RegisterRequest) {
        return this._http.post<UserEntity>(this._url, body);
    }
    replace(id: number, body: RegisterRequest) {
        return this._http.put<UserEntity>(`${this._url}/${id}`, body);
    }
    update(id: number, changes: Partial<RegisterRequest>) {
        return this._http.patch<UserEntity>(`${this._url}/${id}`, changes);
    }
    delete(id: number) {
        return this._http.delete<void>(`${this._url}/${id}`);
    }
}
```

| Method   | Sends                   | Use for |
| -------- | ----------------------- | ------- |
| `get`    | nothing (params in URL) | read    |
| `post`   | a body                  | create  |
| `put`    | the **whole** object    | replace |
| `patch`  | **some** fields         | update  |
| `delete` | nothing                 | delete  |

Query params: `get(url, { params: { q: 'bob', page: 2 } })` → `?q=bob&page=2`.

### In the component: 3 ways

```ts
// a. subscribe (+ loading / error signals)
this._userService.getAll().subscribe({
    next: (users) => this.users.set(users),
    error: (err: HttpErrorResponse) => this.error.set(err.message),
});

// b. async / await
const user = await firstValueFrom(this._userService.create(form));

// c. as a signal
readonly users = toSignal(this._userService.getAll(), { initialValue: [] });
```

> ⚠️ An Observable is **lazy**: no `subscribe()` (or `firstValueFrom`, `toSignal`, `| async`) → **no request is sent**.

One HTTP call emits once and completes: no unsubscribe needed. Long-lived streams (`interval`, route params, `valueChanges`) need `takeUntilDestroyed()` (see [LIFECYCLE.md](../../03-components/lifecycle/LIFECYCLE.md)).

---

## 3. RxJS: the operators you'll actually use

| Operator               | Does                                               |
| ---------------------- | -------------------------------------------------- |
| `map`                  | transform each value                               |
| `filter`               | keep some values                                   |
| `tap`                  | side effect, value unchanged (debug, loading flag) |
| `debounceTime(300)`    | wait for a pause (search boxes)                    |
| `distinctUntilChanged` | skip the same value twice in a row                 |
| `switchMap`            | value → new request, **cancel the previous one**   |
| `catchError`           | replace an error (by a value, or re-throw)         |
| `forkJoin([a$, b$])`   | wait for all (like `Promise.all`)                  |
| `combineLatest`        | latest of each, every time one changes             |

### Live search

```ts
readonly results = toSignal(
    toObservable(this.query).pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((q) => this._http.get<UserEntity[]>(this._url, { params: { q } }).pipe(
            catchError(() => of([])), // inside switchMap: an error must not end the search
        )),
    ),
    { initialValue: [] },
);
```

---

## 4. Errors

| Status | Meaning                                               |
| ------ | ----------------------------------------------------- |
| `0`    | never reached a server: API down, wrong URL, **CORS** |
| `400`  | bad request (validation)                              |
| `401`  | not logged in / bad token                             |
| `403`  | logged in, not allowed                                |
| `404`  | not found                                             |
| `500`  | the server crashed                                    |

- In a **service**: `catchError` → make a readable message → `throwError(() => new Error(msg))`.
- For **every** request (401 → logout, add a token): an **interceptor** (`core/interceptors/token.interceptor.ts`, [TOKEN.md](../../07-security/token/TOKEN.md)).

---

## 🐛 Troubleshooting

### Nothing happens, no request in the Network tab

Nobody subscribed. Add `.subscribe()`, `firstValueFrom`, `toSignal` or `| async`.

### `Http failure response for ...: 0 Unknown Error`

API not running (`npm run dev`), wrong port in `environment`, or CORS blocked by the server.

### `NullInjectorError: No provider for HttpClient`

`provideHttpClient()` is missing in `app.config.ts`.

### The search stops working after one error

`catchError` is outside `switchMap`: the error ended the whole stream. Put it inside.

---

**Next:** [Mappers](../mappers/MAPPERS.md)
