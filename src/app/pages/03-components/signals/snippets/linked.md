```ts signals.component.ts
import { computed, linkedSignal, signal } from '@angular/core';

readonly category = signal<'fruits' | 'vegetables'>('fruits');
readonly products = computed(() => (this.category() === 'fruits' ? FRUITS : VEGETABLES));

// writable like a signal (selected.set(p)),
// but goes back to the 1st product each time products() changes
readonly selected = linkedSignal(() => this.products()[0]);

readonly quantity = signal(1);
readonly total = computed(() => this.selected().price * this.quantity());
```

```ts keep the choice if it still exists
readonly selected = linkedSignal<Product[], Product>({
    source: this.products,
    computation: (products, previous) =>
        products.find((p) => p.id === previous?.value.id) ?? products[0],
});
```

```ts an editable copy of an input
// the parent's value, but the child can change it locally
readonly user = input.required<User>();
readonly draft = linkedSignal(() => ({ ...this.user() }));
```
