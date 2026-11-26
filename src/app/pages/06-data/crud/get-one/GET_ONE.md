# Get one: read the `:id` from the URL, then load the item

> 📖 **Official docs:** [Reading route state](https://angular.dev/guide/routing/read-route-state) · [`withComponentInputBinding`](https://angular.dev/api/router/withComponentInputBinding) · [`toSignal`](https://angular.dev/api/core/rxjs-interop/toSignal) · [`switchMap`](https://rxjs.dev/api/operators/switchMap)

Where: `src/app/pages/06-data/crud/get-one`
Demo pages: `/data/crud/get-one/route/1` (option B), `/data/crud/get-one/input/1` (option C). Admin only, like the other `/data/crud` pages.
More on the router side (snapshot vs observable, query params, resolvers): [ACTIVATED_ROUTE.md](../../../04-routing/activated-route/ACTIVATED_ROUTE.md)

```
/items/42 ──▶ route 'items/:id' ──▶ id = '42' ──▶ ItemService.getOneItem('42') ──▶ item() ──▶ template
```

Two ways to write it. Pick one:

|                                   | **B. `ActivatedRoute` + `switchMap`**                         | **C. `input()` + `withComponentInputBinding`** |
| --------------------------------- | ------------------------------------------------------------- | ---------------------------------------------- |
| Extra setup                       | none                                                          | 1 line in `app.config.ts`                      |
| Component knows about the router? | yes (`inject(ActivatedRoute)`)                                | no, the id is just an input                    |
| Easy to test / reuse              | ok                                                            | ✅ just set the input                          |
| Use it when                       | you also need other router stuff (`queryParamMap`, `data`...) | default choice in a new app                    |

---

## Step 1. The route (same for B and C)

```ts
// app.routes.ts
export const routes: Routes = [{ path: 'items/:id', component: DisplayItemComponent }];
```

```html
<!-- link to it -->
<a [routerLink]="['/items', item.id]">See</a>
```

---

## Step 2B. `ActivatedRoute` + `switchMap` + `toSignal`

```ts
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map, switchMap } from 'rxjs';

@Component({
    imports: [FormItemComponent],
    selector: 'app-display-item',
    templateUrl: './display-item.component.html',
})
export class DisplayItemComponent {
    private readonly _itemService = inject(ItemService);
    private readonly _activatedRoute = inject(ActivatedRoute);

    protected readonly item = toSignal(
        this._activatedRoute.paramMap.pipe(
            map((params) => params.get('id')!), // 1. read ':id'
            switchMap((id) => this._itemService.getOneItem(id)), // 2. load it (cancels the old request)
        ),
    );
}
```

## Step 2C. `input()` + `withComponentInputBinding()`

```ts
// app.config.ts
provideRouter(routes, withComponentInputBinding());
```

```ts
import { Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';

export class DisplayItemComponent {
    private readonly _itemService = inject(ItemService);

    readonly id = input.required<string>(); // name = ':id' in the route

    protected readonly item = toSignal(
        toObservable(this.id).pipe(switchMap((id) => this._itemService.getOneItem(id))),
    );
}
```

> 💡 The input name **must** match the route param: `:id` → `id`. Wrong name = the input stays empty, no error.

---

## Step 3. The template (same for B and C)

`item()` is `Item | undefined` until the answer arrives:

```html
@if (item(); as item) {
<app-form-item [item]="item" />
} @else {
<p>Loading…</p>
}
```

---

## Step 4 (optional). Item not found (404)

If the request errors, `toSignal` **throws** when you read `item()`. Catch it inside `switchMap`:

```ts
switchMap((id) =>
  this._itemService.getOneItem(id).pipe(
    catchError(() => of(null)), // 404 → null, the stream keeps working for the next id
  ),
),
```

```html
@if (item() === null) {
<p>Item not found.</p>
} @else if (item(); as item) {
<app-form-item [item]="item" />
} @else {
<p>Loading…</p>
}
```

> ⚠️ Put `catchError` **inside** `switchMap`, not after it. After it, the first error ends the whole stream: the next id would never load.

---

## The demo in this repo (people from json-server)

The demo loads a **person** (`UserController.getOne(id)`, admin only) instead of an item. Same pattern, plus a loading state and the error message.

```
src/app/pages/06-data/crud/get-one/
├── get-one.routes.ts                 ← the 2 routes, spread into crud.routes.ts
├── get-one.state.ts                  ← GetOneState + loadUser(controller, id)
├── get-one-route/                    ← option B: ActivatedRoute + switchMap
├── get-one-input/                    ← option C: input() + withComponentInputBinding
├── get-one-view/                     ← the template both use (links 1…5, 99, abc + the card)
└── GET_ONE.md                        ← this file
```

### Step 1. The routes (`get-one.routes.ts`)

```ts
export const getOneRoutes: Routes = [
    { path: 'get-one', redirectTo: 'get-one/route/1', pathMatch: 'full' },
    {
        path: 'get-one/route/:id',
        loadComponent: () =>
            import('./get-one-route/get-one-route.component').then((m) => m.GetOneRouteComponent),
    },
    {
        path: 'get-one/input/:id',
        loadComponent: () =>
            import('./get-one-input/get-one-input.component').then((m) => m.GetOneInputComponent),
    },
];
```

```ts
// pages/06-data/crud/crud.routes.ts: inside the guarded children
children: [
  { path: 'get-all', loadComponent: ... },
  ...getOneRoutes, // 👈
],
```

### Step 2. One state instead of 3 signals (`get-one.state.ts`)

```ts
export type GetOneState =
    | { status: 'loading' }
    | { status: 'loaded'; user: UserResponse }
    | { status: 'error'; message: string };

export const LOADING: GetOneState = { status: 'loading' };

export function loadUser(controller: UserController, id: number): Observable<GetOneState> {
    if (!Number.isInteger(id) || id < 1) {
        return of<GetOneState>({
            status: 'error',
            message: 'the id must be a whole number above 0',
        });
    }
    return defer(() => controller.getOne(id)).pipe(
        // Promise → Observable, started on subscribe
        map((user): GetOneState => ({ status: 'loaded', user })),
        catchError((err) => of<GetOneState>({ status: 'error', message: toMessage(err) })),
        startWith(LOADING), // "Loading…" right away
    );
}
```

| Piece                                | Why                                                                                                                     |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- |
| `defer(() => controller.getOne(id))` | the controller returns a **Promise**; `defer` turns it into an Observable and only calls it when `switchMap` subscribes |
| `startWith(LOADING)`                 | every new id shows "Loading…" first, even when an old user is on screen                                                 |
| `catchError` inside                  | `404` → `user not found`, `0` → `the API is not running`, `forbidden` / `unauthorized` from the controller              |

> 💡 With a Promise, `switchMap` can't **cancel** the request, but it **ignores** the old answer: the last id clicked always wins.

### Step 3B. Option B (`get-one-route.component.ts`)

```ts
export class GetOneRouteComponent {
    private readonly _activatedRoute = inject(ActivatedRoute);
    private readonly _userController = inject(UserController);

    private readonly _id$ = this._activatedRoute.paramMap.pipe(
        map((params) => Number(params.get('id'))),
    );

    protected readonly _id = toSignal(this._id$, { requireSync: true }); // paramMap has a value right away

    protected readonly _state = toSignal(
        this._id$.pipe(switchMap((id) => loadUser(this._userController, id))),
        { initialValue: LOADING },
    );
}
```

```html
<app-get-one-view
    heading="Get one: option B"
    basePath="/data/crud/get-one/route"
    [id]="_id()"
    [state]="_state()"
/>
```

### Step 3C. Option C (`get-one-input.component.ts`)

```ts
export class GetOneInputComponent {
    private readonly _userController = inject(UserController);

    readonly id = input.required({ transform: numberAttribute }); // '42' → 42, 'abc' → NaN

    protected readonly _state = toSignal(
        toObservable(this.id).pipe(switchMap((id) => loadUser(this._userController, id))),
        { initialValue: LOADING },
    );
}
```

```html
<app-get-one-view
    heading="Get one: option C"
    basePath="/data/crud/get-one/input"
    [id]="id()"
    [state]="_state()"
/>
```

### Step 4. The shared view (`get-one-view.component.html`)

`@let` + `status` = TypeScript knows which fields exist in each branch:

```html
<nav class="d-flex flex-wrap gap-2 mb-3">
    @for (n of ids; track n) {
    <!-- [1, 2, 3, 4, 5, 99, 'abc'] -->
    <a
        class="btn btn-sm btn-outline-primary"
        [routerLink]="[basePath(), n]"
        routerLinkActive="active"
        >{{ n }}</a
    >
    }
</nav>

@let s = state(); @if (s.status === 'loading') {
<p>Loading…</p>
} @else if (s.status === 'error') {
<div class="alert alert-danger">{{ s.message }}</div>
<!-- s.message exists here only -->
} @else if (_isAdmin()) {
<h3>{{ s.user.name }}</h3>
<!-- s.user exists here only -->
}
```

> ⚠️ `[routerLink]="[basePath(), n]"` (absolute), not `['..', n]`: the route path `get-one/route/:id` is **one** route, so `..` goes up all 3 segments at once.

### Try it

| Click                                | You see                                                                         |
| ------------------------------------ | ------------------------------------------------------------------------------- |
| `1` → `2`                            | "Loading…" then person 2: the component was **reused**, the new id still loaded |
| `99`                                 | `user not found` (json-server `404`)                                            |
| `abc`                                | `the id must be a whole number above 0` (no request sent)                       |
| Admin switch off                     | warning + the card disappears; the next click → `forbidden`                     |
| `npm start` instead of `npm run dev` | `the API is not running (npm run dev)`                                          |

---

## ⚠️ The old version (what not to do)

```ts
private readonly item = signal<Item>({ id: uuidv4(), name: 'item', /* fake placeholder */ });

async ngOnInit() {
  this._activatedRoute.params.subscribe({ next: (params) => this.id.set(params['id']) });
  this.item.set(await firstValueFrom(this._itemService.getOneItem(this.id())));
}
```

| Problem                              | Why                                                                                                   | Fixed by                          |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------- | --------------------------------- |
| `/items/1` → `/items/2` shows item 1 | Angular **reuses** the component, `ngOnInit` doesn't run again, the fetch is outside the subscription | `switchMap` runs on every new id  |
| Subscription never closed            | no `takeUntilDestroyed` / `unsubscribe`                                                               | `toSignal` unsubscribes by itself |
| Click 1 → 2 fast: item 1 may win     | two requests race, the last to answer wins                                                            | `switchMap` cancels the old one   |
| Template error on `item`             | `private` fields can't be read in the template                                                        | `protected`                       |
| A fake item flashes on screen        | placeholder with `uuidv4()`                                                                           | `undefined` + `@if` / "Loading…"  |
