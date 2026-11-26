# Lifecycle + `viewChild`

> 📖 **Official docs:** [Lifecycle](https://angular.dev/guide/components/lifecycle) · [Queries (viewChild)](https://angular.dev/guide/components/queries)

Step 3 of the learning path. A component is created, gets its inputs, is rendered, and is destroyed. Angular lets you run code at each step, and grab elements or child components from your template.

Demo page: `/components/lifecycle` (create / destroy a child and watch the log).

---

## 1. The hooks, in order

| #   | Hook                           | When                                 | Use it to                                          |
| --- | ------------------------------ | ------------------------------------ | -------------------------------------------------- |
| 1   | `constructor`                  | created                              | `inject()`, `effect()`. **Inputs are not set yet** |
| 2   | `ngOnChanges(changes)`         | an input changed (also before 3)     | rarely needed with signal inputs: use `computed()` |
| 3   | `ngOnInit()`                   | once, inputs are set                 | first load that depends on an input                |
| 4   | `afterNextRender(() => ...)`   | the HTML is on screen (browser only) | focus, measure, start a third-party library        |
| 5   | `ngOnDestroy()` / `DestroyRef` | removed (`@if` false, navigation...) | clear timers, close sockets, unsubscribe           |

```ts
export class TickerComponent implements OnInit, OnDestroy {
    readonly label = input.required<string>();

    constructor() {
        const id = setInterval(() => this.ticks.update((t) => t + 1), 1000);
        inject(DestroyRef).onDestroy(() => clearInterval(id)); // cleanup next to setup

        afterNextRender(() => {
            /* DOM ready */
        });
    }

    ngOnInit() {
        console.log(this.label()); // ✅ set
    }

    ngOnDestroy() {}
}
```

> `implements OnInit` isn't required, but it makes TypeScript check the method name.

### Do I still need them?

| Before                                       | Now                                         |
| -------------------------------------------- | ------------------------------------------- |
| `ngOnChanges` to recompute from an input     | `computed(() => ... this.input() ...)`      |
| `ngOnInit` to load data                      | `httpResource()` or `toSignal()` in a field |
| `ngOnDestroy` + `subscription.unsubscribe()` | `takeUntilDestroyed()` or `toSignal()`      |
| `ngAfterViewInit` to touch the DOM           | `afterNextRender()`                         |

### Unsubscribe automatically

```ts
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

constructor() {
    this._route.paramMap.pipe(takeUntilDestroyed()).subscribe(...);
}
```

Outside the constructor: `takeUntilDestroyed(this._destroyRef)` with `_destroyRef = inject(DestroyRef)`.

---

## 2. `viewChild()`: grab something from your template

```html
<input #nameInput /> <app-ticker />
```

```ts
private readonly _nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
private readonly _ticker = viewChild(TickerComponent);

focus() {
    this._nameInput()?.nativeElement.focus();
}
reset() {
    this._ticker()?.reset(); // call a public method of the child
}
```

| Function                  | Returns                                                          |
| ------------------------- | ---------------------------------------------------------------- |
| `viewChild('ref')`        | signal of the `#ref` element (or `undefined`)                    |
| `viewChild(Component)`    | signal of the child instance (or `undefined`)                    |
| `viewChild.required(...)` | never `undefined` (throws if missing): for elements always there |
| `viewChildren(...)`       | signal of all matches (readonly array)                           |
| `contentChild(...)`       | something the **parent projected** with `ng-content`             |

> Prefer `input()` / `output()` to talk to a child. `viewChild` is for DOM work (focus, scroll) or calling a method like `reset()`.

---

## 🐛 Troubleshooting

### `this.label()` throws `NG0950: Input is required but no value is available yet`

You read a required input in the constructor. Move it to `ngOnInit`, a `computed` or the template.

### `viewChild()` returns `undefined`

The element isn't rendered yet (or is in a false `@if`). Read it in an event handler, an `effect` or `afterNextRender`.

### `document is not defined` (SSR)

DOM code outside `afterNextRender` runs on the server too. Move it inside.

---

**Next:** [Custom directives](../directives/DIRECTIVES.md)
