# Signals

> 📖 **Official docs:** [Signals](https://angular.dev/guide/signals) · [linkedSignal](https://angular.dev/guide/signals/linked-signal) · [RxJS interop](https://angular.dev/ecosystem/rxjs-interop)

Step 3 of the learning path. A signal is a value that **tells Angular when it changes**, so the screen updates by itself.

Demo page: `/components/signals`.

---

## Why signals?

In Angular 22, components are **`OnPush`** (and the app is zoneless): Angular only re-renders a component when it knows something changed. A plain field changed by a timer, an HTTP answer or a `subscribe` **won't show**. A signal always does.

> **Rule:** anything that changes on screen → a signal.

---

## Cheat sheet

| Need                                             | Use                                                          |
| ------------------------------------------------ | ------------------------------------------------------------ |
| a value that changes                             | `signal(initial)`                                            |
| read it                                          | `count()`                                                    |
| replace it                                       | `count.set(5)`                                               |
| change it from the old value                     | `count.update(c => c + 1)`                                   |
| a value **made from** other signals              | `computed(() => ...)`                                        |
| writable, but **reset** when another one changes | `linkedSignal(() => ...)`                                    |
| **do something** (not compute) when it changes   | `effect(() => ...)`                                          |
| expose it read-only (service)                    | `readonly x = this._x.asReadonly()`                          |
| Observable → signal                              | `toSignal(obs$, { initialValue })`                           |
| signal → Observable                              | `toObservable(sig)`                                          |
| a value from the parent                          | `input()` (see [INPUT.md](../input/INPUT.md))                |
| data from an API                                 | `httpResource()` (see [HTTP.md](../../06-data/http/HTTP.md)) |

---

## 1. `signal()`

```ts
protected readonly count = signal(0);
protected readonly user = signal<User | null>(null); // type when it can be null

increment() {
    this.count.update((c) => c + 1);
}
```

```html
<p>{{ count() }}</p>
<button (click)="increment()">+1</button>
<button (click)="count.set(0)">Reset</button>
```

### Arrays and objects: always a new reference

```ts
this.items().push(item); // ❌ nobody is told
this.items.update((list) => [...list, item]); // ✅
this.items.update((list) => list.filter((i) => i.id !== id)); // ✅
this.user.update((u) => ({ ...u!, name: 'Bob' })); // ✅
```

---

## 2. `computed()`

```ts
readonly double = computed(() => this.count() * 2);
readonly filtered = computed(() =>
    this.users().filter((u) => u.name.includes(this.search())),
);
readonly total = computed(() => this.cart().reduce((s, i) => s + i.price * i.qty, 0));
```

- **Read-only**, **lazy**, **cached**: only re-computed when a signal it reads changes.
- Prefer it to a method in the template: `{{ total() }}` instead of `{{ getTotal() }}`.

---

## 3. `effect()`

For **side effects** only: things outside Angular's data (localStorage, `document.title`, logging, a chart library).

```ts
constructor() {
    effect(() => {
        localStorage.setItem('theme', this.theme()); // runs at start + each change
    });
}
```

- Must be created in an **injection context** (constructor or field initializer).
- Destroyed with the component (or the service).
- ❌ To compute a value → `computed`. ❌ To copy a value into a signal → `linkedSignal`. ❌ To react to a click → the click handler.

---

## 4. `linkedSignal()`

A **writable** signal that goes back to a computed value each time its source changes.

```ts
readonly products = computed(() => (this.category() === 'fruits' ? FRUITS : VEGETABLES));
readonly selected = linkedSignal(() => this.products()[0]);

this.selected.set(cherry); // the user picks one
// category changes → selected = first product of the new list
```

Keep the previous choice when it still exists:

```ts
readonly selected = linkedSignal<Product[], Product>({
    source: this.products,
    computation: (products, previous) =>
        products.find((p) => p.id === previous?.value.id) ?? products[0],
});
```

Editable copy of an input: `readonly draft = linkedSignal(() => ({ ...this.user() }));`

---

## 5. Signals ↔ RxJS

```ts
import { toObservable, toSignal } from '@angular/core/rxjs-interop';

// Observable → signal: subscribes now, unsubscribes on destroy
readonly users = toSignal(this._userService.getAll(), { initialValue: [] });

// signal → Observable → signal: a debounced search
readonly results = toSignal(
    toObservable(this.search).pipe(
        debounceTime(300),
        switchMap((q) => this._userService.search(q)),
    ),
    { initialValue: [] },
);
```

---

## 🐛 Troubleshooting

### The page shows `[Function]` or the code of a function

You forgot the `()`: `{{ count() }}`.

### I `push` into the array and the page doesn't change

Same reference. `items.update(l => [...l, x])`.

### `NG0600: Writing to signals is not allowed in a computed`

`computed` must only read. Move the write to an event handler, or use `linkedSignal`.

### `NG0203: effect() can only be used within an injection context`

Create the effect in the constructor or as a field, not in `ngOnInit` or a click handler.

### `toSignal()` value is `undefined`

Normal before the first value. Pass `{ initialValue: ... }` or handle `undefined` in the template.

---

**Next:** [Input](../input/INPUT.md) · [Output](../output/OUTPUT.md)
