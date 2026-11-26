# ActivatedRoute: params, query params, route data, resolvers

> 📖 **Official docs:** [Define routes](https://angular.dev/guide/routing/define-routes) · [Reading route state](https://angular.dev/guide/routing/read-route-state) · [`ActivatedRoute`](https://angular.dev/api/router/ActivatedRoute) · [`withComponentInputBinding`](https://angular.dev/api/router/withComponentInputBinding) · [`ResolveFn`](https://angular.dev/api/router/ResolveFn)

Where: `src/app/pages/04-routing/activated-route`
Demo page: `/routing/activated-route/1` (every way below, side by side, live: see section 7)
Full "load one item by id" example: [GET_ONE.md](../../06-data/crud/get-one/GET_ONE.md)

```
/items/42?tab=reviews&page=2
       ──        ───────────────
     param         query params          + route data: { title: 'Item' } (set in app.routes.ts)
```

| What              | In the URL     | Route config                      | Read with                  |
| ----------------- | -------------- | --------------------------------- | -------------------------- |
| **Param**         | `/items/42`    | `path: 'items/:id'`               | `paramMap.get('id')`       |
| **Query param**   | `?tab=reviews` | nothing                           | `queryParamMap.get('tab')` |
| **Data**          | not in the URL | `data: { title: 'Item' }`         | `data['title']`            |
| **Resolved data** | not in the URL | `resolve: { item: itemResolver }` | `data['item']`             |

> 💡 Everything from the URL is a **string** (or `null`). `'42'`, not `42`. Convert it yourself: `Number(id)`.

---

## 1. Route setup

```ts
// app.routes.ts
export const routes: Routes = [
    { path: 'items', component: ListItemsComponent },
    { path: 'items/:id', component: DisplayItemComponent }, // one param
    { path: 'shops/:shopId/items/:id', component: ShopItemComponent }, // two params
];
```

```ts
// app.config.ts
export const appConfig: ApplicationConfig = {
    providers: [provideRouter(routes, withComponentInputBinding())], // needed for section 2.4 only
};
```

### Go there

```html
<!-- template -->
<a [routerLink]="['/items', item.id]">See</a>
<a [routerLink]="['/items', item.id]" [queryParams]="{ tab: 'reviews' }">Reviews</a>
<a routerLink="/items/42" routerLinkActive="active">Item 42</a>
```

```ts
// code
private readonly _router = inject(Router);

this._router.navigate(['/items', id]);
this._router.navigate(['/items', id], { queryParams: { tab: 'reviews' } });
this._router.navigate([], { queryParams: { page: 2 }, queryParamsHandling: 'merge' }); // keep the others, change page
```

> ⚠️ `['/items', id]` (array) puts the `/` for you. `'/items/' + id` works too but breaks if `id` has special characters.

---

## 2. Read a param: the 4 ways

### 2.1 `snapshot`: read once

```ts
private readonly _activatedRoute = inject(ActivatedRoute);

ngOnInit() {
  const id = this._activatedRoute.snapshot.paramMap.get('id');
}
```

⚠️ Only the value **when the page opened**. `/items/1` → `/items/2` reuses the component: `id` stays `'1'`.
✅ OK when the page can't link to itself (an edit form you always leave via "Save").

### 2.2 `paramMap.subscribe`: follows changes, manual cleanup

```ts
private readonly _destroyRef = inject(DestroyRef);

ngOnInit() {
  this._activatedRoute.paramMap
    .pipe(takeUntilDestroyed(this._destroyRef))
    .subscribe((params) => {
      this.id.set(params.get('id')!); // runs again on every new id
      // ⚠️ fetch HERE, not after subscribe()
    });
}
```

⚠️ Fetching inside with `await firstValueFrom(...)`: two fast clicks = two requests racing, the slow one can win. Use 2.3.

### 2.3 `paramMap` + `switchMap` + `toSignal` ✅

```ts
protected readonly item = toSignal(
  this._activatedRoute.paramMap.pipe(
    map((params) => params.get('id')!),
    switchMap((id) => this._itemService.getOneItem(id)), // cancels the old request
  ),
);
```

- No `ngOnInit`, no `subscribe`, no cleanup: `toSignal` unsubscribes when the component dies.
- `item()` is `undefined` until the first answer → `@if (item(); as item)`.

### 2.4 `input()` + `withComponentInputBinding()` ✅ (Angular 22 default)

```ts
readonly id = input.required<string>(); // ':id' → id

protected readonly item = toSignal(
  toObservable(this.id).pipe(switchMap((id) => this._itemService.getOneItem(id))),
);
```

- No `ActivatedRoute` at all: the component doesn't know it comes from a route → easy to test (`fixture.componentRef.setInput('id', '42')`).
- Works for **params, query params and data** (same input syntax).
- Need a number? `readonly id = input.required({ transform: numberAttribute });`

### Which one?

|                              | Follows `/1` → `/2` | Cleanup | Cancels old request | Use it                          |
| ---------------------------- | ------------------- | ------- | ------------------- | ------------------------------- |
| 2.1 `snapshot`               | ❌                  | –       | –                   | the page can't link to itself   |
| 2.2 `subscribe`              | ✅                  | by hand | ❌                  | avoid (old code)                |
| 2.3 `switchMap` + `toSignal` | ✅                  | auto    | ✅                  | you need other router stuff too |
| 2.4 `input()`                | ✅                  | auto    | ✅                  | **default**                     |

> 💡 `paramMap.get('id')` vs `params['id']`: same value. `paramMap` is typed (`string | null`) and has `getAll()` for repeated keys. Prefer `paramMap`.

---

## 3. Query params (`?tab=reviews&page=2`)

No route config: any page can get any query param.

```ts
// with ActivatedRoute
protected readonly tab = toSignal(
  this._activatedRoute.queryParamMap.pipe(map((q) => q.get('tab') ?? 'details')),
  { initialValue: 'details' },
);

// with withComponentInputBinding
readonly tab = input<string>('details'); // ?tab=... → tab
readonly page = input(1, { transform: numberAttribute }); // ?page=2 → 2
```

Change one without leaving the page:

```ts
this._router.navigate([], {
    relativeTo: this._activatedRoute,
    queryParams: { page: 3 },
    queryParamsHandling: 'merge', // keep ?tab=reviews
});
```

| Use                                                     | Param `:id`    | Query param `?x=`       |
| ------------------------------------------------------- | -------------- | ----------------------- |
| **Which** thing (required)                              | ✅ `/items/42` |                         |
| **How** to show it (optional): filters, page, tab, sort |                | ✅ `?page=2&sort=price` |

> ⚠️ With `input()` + `withComponentInputBinding`, a query param that disappears from the URL sets the input to `undefined`, not back to its default. Use `?? 'details'` in a `computed()` if you need a fallback.

---

## 4. Route data (static)

Values you write in the route, not in the URL: page title, breadcrumbs, a flag...

```ts
// app.routes.ts
{ path: 'items/:id', component: DisplayItemComponent, data: { title: 'Item details', showBack: true } }
```

```ts
// with ActivatedRoute
protected readonly title = this._activatedRoute.snapshot.data['title'];

// with withComponentInputBinding
readonly title = input<string>();
readonly showBack = input(false);
```

> 💡 For the browser tab title, use `title: 'Item details'` on the route directly (no `data`), Angular sets `document.title` for you.

---

## 5. Resolvers: load before the page opens

The router fetches the item **first**, then shows the page with the item already there. No "Loading…" in the component.

### Step 1. The resolver

```ts
// core/resolvers/item.resolver.ts
export const itemResolver: ResolveFn<Item> = (route) => {
    const id = route.paramMap.get('id')!;
    return inject(ItemService).getOneItem(id); // Observable, Promise or value: all fine
};
```

### Step 2. Put it on the route

```ts
{
  path: 'items/:id',
  component: DisplayItemComponent,
  resolve: { item: itemResolver }, // key 'item' → data['item'] / input 'item'
}
```

### Step 3. Read it

```ts
// with withComponentInputBinding
readonly item = input.required<Item>(); // already loaded, never undefined

// with ActivatedRoute
protected readonly item = toSignal(
  this._activatedRoute.data.pipe(map((data) => data['item'] as Item)),
  { requireSync: true },
);
```

### Step 4. Not found? Redirect

```ts
export const itemResolver: ResolveFn<Item | RedirectCommand> = (route) => {
    const router = inject(Router);
    return inject(ItemService)
        .getOneItem(route.paramMap.get('id')!)
        .pipe(
            catchError(() => of(new RedirectCommand(router.parseUrl('/items')))), // 404 → back to the list
        );
};
```

|              | Resolver                                      | Load in the component (`GET_ONE.md`) |
| ------------ | --------------------------------------------- | ------------------------------------ |
| Page appears | **after** the data arrives                    | **at once**, then fills in           |
| "Loading…"   | none (the old page stays while loading)       | in the template                      |
| Slow API     | feels frozen 😬                               | feels fast, shows a spinner          |
| Use it when  | data is fast / the page is useless without it | default                              |

> ⚠️ A resolver that errors **cancels the navigation** (the user stays on the old page, nothing happens). Always `catchError`.
> 💡 By default resolvers re-run only when **params** change. Need them on query param changes too? `runGuardsAndResolvers: 'paramsOrQueryParamsChange'` on the route.

---

## 6. Common errors

| Error                                                     | Cause                                                                             | Fix                                                                   |
| --------------------------------------------------------- | --------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| `/items/1` → `/items/2` still shows item 1                | `snapshot`, or fetch outside the subscription                                     | 2.3 or 2.4                                                            |
| `input()` stays `undefined`                               | `withComponentInputBinding()` missing, or input name ≠ `:id` name                 | check `app.config.ts` and the name                                    |
| `NG0950: Input is required but no value is available yet` | reading `input.required()` in the constructor / field init without `toObservable` | read it in a `computed`, `effect`, template or `toObservable`         |
| `toSignal() can only be used within an injection context` | `toSignal` called in `ngOnInit`                                                   | call it as a field (like the examples)                                |
| `id + 1` gives `'421'`                                    | params are strings                                                                | `Number(id)` or `transform: numberAttribute`                          |
| Page never opens, no error                                | resolver Observable never completes or errors                                     | `catchError`, and make sure the Observable ends (HTTP ends by itself) |

---

## 7. The demo page (live panel)

One component reads the **same** route state in every way above, so you can watch which ones follow when the URL changes.

```
src/app/pages/04-routing/
├── app.routes.example.ts            ← mounts activated-route.routes.ts
└── activated-route/
    ├── activated-route.routes.ts
    ├── activated-route.component.ts
    ├── activated-route.component.html
    └── ACTIVATED_ROUTE.md   ← this file
```

### Step 1. The routes

```ts
// pages/04-routing/activated-route/activated-route.routes.ts
export const routes: Routes = [
    { path: '', redirectTo: '1', pathMatch: 'full' },
    {
        path: ':id',
        title: 'ActivatedRoute demo',
        data: { heading: 'ActivatedRoute: live panel', showBack: true },
        loadComponent: () =>
            import('./activated-route.component').then((m) => m.ActivatedRouteComponent),
    },
];
```

```ts
// pages/04-routing/app.routes.example.ts (itself loaded at /routing by app.routes.ts)
{
    path: 'activated-route',
    loadChildren: () => import('./activated-route/activated-route.routes').then((r) => r.routes),
},
```

> 💡 The data key is `heading`, not `title`: `title` already means "browser tab title" on a route, two things with the same name is confusing.

### Step 2. The component: the 4 ways to read `:id`

```ts
export class ActivatedRouteComponent {
    private readonly _activatedRoute = inject(ActivatedRoute);
    private readonly _router = inject(Router);

    // 2.1 snapshot: read ONCE
    protected readonly _snapshotId = this._activatedRoute.snapshot.paramMap.get('id');

    // 2.2 subscribe (set in the constructor, see below)
    protected readonly _subscribeId = signal<string | null>(null);

    // 2.3 toSignal
    protected readonly _signalId = toSignal(
        this._activatedRoute.paramMap.pipe(map((params) => params.get('id'))),
        { requireSync: true },
    );

    // 2.4 input()
    readonly id = input<string>();

    constructor() {
        this._activatedRoute.paramMap
            .pipe(takeUntilDestroyed(inject(DestroyRef)))
            .subscribe((params) => this._subscribeId.set(params.get('id')));
    }
}
```

### Step 3. Query params: the `undefined` trap, live

```ts
// with ActivatedRoute: the default goes in the pipe
protected readonly _tabFromRoute = toSignal(
  this._activatedRoute.queryParamMap.pipe(map((q) => q.get('tab') ?? 'details')),
  { initialValue: 'details' },
);

// with input(): undefined when the param is not in the URL → default in a computed
readonly tab = input<string>();
readonly page = input<string>();
protected readonly _tab = computed(() => this.tab() ?? 'details');
protected readonly _page = computed(() => Number(this.page() ?? 1));

// buttons: change one query param, keep the others
protected setQuery(changes: { tab?: string | null; page?: number | null }): void {
  this._router.navigate([], {
    relativeTo: this._activatedRoute,
    queryParams: changes,          // null = remove it from the URL
    queryParamsHandling: 'merge',
  });
}
```

```html
<button (click)="setQuery({ tab: 'reviews' })">reviews</button>
<button (click)="setQuery({ tab: null })">remove ?tab</button>
<button (click)="setQuery({ page: _page() + 1 })">page ›</button>
```

### Step 4. Route data

```ts
protected readonly _dataFromRoute = this._activatedRoute.snapshot.data; // { heading, showBack }
readonly heading = input<string>();
readonly showBack = input(false);
```

```html
<td>{{ _dataFromRoute['heading'] }}</td>
<!-- brackets: data is an index signature -->
<td>{{ heading() }}</td>
```

### Step 5. Keep the query params when the id changes

```html
@for (n of ids; track n) {
<a
    [routerLink]="['/routing/activated-route', n]"
    queryParamsHandling="preserve"
    routerLinkActive="active"
    >{{ n }}</a
>
}
```

Without `queryParamsHandling="preserve"`, clicking an id drops `?tab` and `?page`.

### Try it

| Do                    | You see                                                                                                      |
| --------------------- | ------------------------------------------------------------------------------------------------------------ |
| Click `2`, `3`...     | snapshot stays on the **first** id (yellow row, "stale"), the 3 others follow                                |
| Click **reviews**     | `?tab=reviews` in the URL, all the tab rows say `reviews`                                                    |
| Click **remove ?tab** | raw `input()` = `undefined` (yellow row), the `computed` and the `ActivatedRoute` one fall back to `details` |
| **page ›** twice      | `?page=3`, and `_page() + 1` = `4` (a real number, not `'31'`)                                               |
| Reload the page       | snapshot = the current id again: it's only wrong **after** a reuse                                           |
