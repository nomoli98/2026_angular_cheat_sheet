```ts counter.component.ts
import { Component, signal } from '@angular/core';

@Component({
    selector: 'app-counter',
    templateUrl: './counter.component.html',
})
export class CounterComponent {
    protected readonly count = signal(0); // type inferred: WritableSignal<number>
    protected readonly user = signal<User | null>(null); // give the type when it can be null

    increment() {
        this.count.update((c) => c + 1); // from the old value
    }

    reset() {
        this.count.set(0); // replace
    }
}
```

```html counter.component.html
<p>count = {{ count() }}</p>
<button (click)="increment()">+1</button>
<button (click)="reset()">Reset</button>

<!-- or directly in the template -->
<button (click)="count.set(0)">Reset</button>
```

```ts arrays and objects
// ❌ same reference → nobody is told
this.items().push(item);

// ✅ a NEW array / object
this.items.update((list) => [...list, item]);
this.items.update((list) => list.filter((i) => i.id !== id));
this.user.update((u) => ({ ...u!, name: 'Bob' }));
```
