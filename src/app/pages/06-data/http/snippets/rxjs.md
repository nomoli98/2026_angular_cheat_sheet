```ts http.component.ts
protected readonly query = signal('');

protected readonly results = toSignal(
    toObservable(this.query).pipe(
        debounceTime(300), // wait until the user stops typing for 300 ms
        distinctUntilChanged(), // same text as before → skip
        switchMap((q) =>
            // a new text cancels the previous request
            q.trim()
                ? this._http.get<UserEntity[]>(this._url, { params: { q } }).pipe(
                      map((list) => list.map(UserMapper)),
                      catchError(() => of([])), // inside: an error must not kill the search
                  )
                : of([]),
        ),
    ),
    { initialValue: [] },
);
```

```ts the operators you'll actually use
obs$.pipe(
    map((x) => x * 2), // transform each value
    filter((x) => x > 0), // keep some values
    tap((x) => console.log(x)), // side effect, value unchanged (debug, loading flag)
    debounceTime(300), // wait for a pause
    distinctUntilChanged(), // skip duplicates in a row
    switchMap((id) => this._http.get(`/users/${id}`)), // value → new request, cancel the old one
    catchError((err) => of([])), // replace an error by a value
);

// combine
forkJoin([a$, b$]); // wait for BOTH requests (like Promise.all)
combineLatest([a$, b$]); // latest value of each, every time one changes
```

```ts Observable vs Promise
// Observable: lazy (nothing happens before subscribe), can emit many values, can be cancelled
this._http.get(url).subscribe((data) => ...);

// Promise: one value
const data = await firstValueFrom(this._http.get(url));
```
