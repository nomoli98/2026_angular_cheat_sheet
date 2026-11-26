import { computed, Service, signal } from '@angular/core';

// ONE instance for the whole app: every component that injects it sees the same cart
@Service()
export class CartService {
    private readonly _items = signal<string[]>([]);

    readonly items = this._items.asReadonly(); // components read, only the service writes
    readonly count = computed(() => this._items().length);

    add(item: string): void {
        this._items.update((list) => [...list, item]);
    }

    clear(): void {
        this._items.set([]);
    }
}
