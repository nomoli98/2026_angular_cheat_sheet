```bash generate
ng g service core/services/cart
```

```ts cart.service.ts
import { computed, Service, signal } from '@angular/core';

@Service() // one instance for the whole app
export class CartService {
    private readonly _items = signal<string[]>([]); // private: only the service writes

    readonly items = this._items.asReadonly(); // public, read-only
    readonly count = computed(() => this._items().length);

    add(item: string): void {
        this._items.update((list) => [...list, item]);
    }

    clear(): void {
        this._items.set([]);
    }
}
```

```ts same thing, older syntax
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' }) // what you'll see in tutorials
export class CartService {}
```
