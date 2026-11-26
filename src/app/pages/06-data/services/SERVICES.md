# Services + dependency injection

> 📖 **Official docs:** [Dependency injection](https://angular.dev/guide/di) · [Creating and using services](https://angular.dev/guide/di/creating-and-using-services)

Step 6 of the learning path. A component should only **show things and react to the user**. The rest (API calls, data shared between pages, business rules) goes in a **service**.

Demo page: `/data/services`.

---

## Why?

| Without a service                                    | With a service               |
| ---------------------------------------------------- | ---------------------------- |
| every component calls `HttpClient` itself            | one place knows the API URL  |
| two pages can't share data (only parent ↔ child can) | both inject the same service |
| logic is hard to test (needs the HTML)               | a plain class: easy to test  |

**Dependency injection (DI)** = you don't `new` the service, you **ask** for it with `inject()`. Angular creates it once and gives everyone the same instance.

---

## 1. Write a service

```bash
ng g service core/services/cart
```

```ts
@Service() // Angular 22. Same as @Injectable({ providedIn: 'root' })
export class CartService {
    private readonly _items = signal<string[]>([]);
    readonly items = this._items.asReadonly();
    readonly count = computed(() => this._items().length);

    add(item: string) {
        this._items.update((list) => [...list, item]);
    }
}
```

- **Private writable signal + public `asReadonly()`**: components read, only the service changes the data.
- You'll see `@Injectable({ providedIn: 'root' })` in older code and tutorials: same behaviour.

## 2. Use it

```ts
export class ShopComponent {
    protected readonly cart = inject(CartService); // field = injection context ✅
}
```

```html
<button (click)="cart.add('🍎')">+ 🍎</button> {{ cart.count() }}
```

`inject()` only works in a **field** or the **constructor** (and in guards, interceptors, resolvers, `providers` factories). Not in a method.

## 3. Scope: one per app, or one per component

| Where                               | Instances                                   |
| ----------------------------------- | ------------------------------------------- |
| `@Service()` / `providedIn: 'root'` | one for the whole app                       |
| `providers: [X]` on a component     | one per component instance (+ its children) |
| `providers: [X]` on a route         | one for that route and its children         |
| `app.config.ts` `providers`         | the whole app (Angular's: router, HTTP...)  |

For a component-only service: `@Service({ autoProvided: false })` (or `@Injectable()`) + `providers: [CounterService]`.

---

## How this repo uses services

```
component → controller (checks the permission) → service (HttpClient + mapper) → API
```

- `core/services/user.service.ts`: HTTP calls for `/people`.
- `core/controllers/user.controller.ts`: who may call what ([CONTROLLER.md](../../../core/controllers/CONTROLLER.md)).
- `core/services/auth.service.ts`: the logged-in user, a signal shared by the whole app.

---

## 🐛 Troubleshooting

### `NullInjectorError: No provider for CartService`

No `@Service()` / `providedIn: 'root'`, and not in any `providers`.

### `NG0203: inject() must be called from an injection context`

`inject()` inside a method. Move it to a field.

### Two components don't see the same data

One of them lists the service in its `providers` → it got its own instance. Remove it.

---

**Next:** [Fake API](../../../../../fake-api/FAKE-API.md) · [HTTP + RxJS](../http/HTTP.md)
