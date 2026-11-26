import { Component, computed, effect, linkedSignal, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import basics from './snippets/basics.md';
import computedCode from './snippets/computed.md';
import effectCode from './snippets/effect.md';
import linked from './snippets/linked.md';
import interop from './snippets/interop.md';

interface Product {
    id: number;
    name: string;
    price: number;
}

const FRUITS: Product[] = [
    { id: 1, name: 'Apple', price: 0.5 },
    { id: 2, name: 'Banana', price: 0.3 },
    { id: 3, name: 'Cherry', price: 4 },
];
const VEGETABLES: Product[] = [
    { id: 4, name: 'Carrot', price: 0.2 },
    { id: 5, name: 'Leek', price: 1.1 },
];

@Component({
    imports: [CodeSnippetComponent, CurrencyPipe, DatePipe],
    selector: 'app-signals',
    templateUrl: './signals.component.html',
})
export class SignalsComponent {
    // page snippets
    protected readonly snippets = { basics, computedCode, effectCode, linked, interop };

    // 1. signal: a value that tells Angular when it changes
    protected readonly count = signal(0);

    // 2. computed: derived, read-only, re-computed only when count changes
    protected readonly double = computed(() => this.count() * 2);
    protected readonly isBig = computed(() => this.count() >= 5);

    // 3. effect: a side effect each time a read signal changes
    protected readonly log = signal<string[]>([]);
    private readonly _logCount = effect(() => {
        const value = this.count(); // tracked
        // untracked write → no loop. Real life: localStorage, analytics, document.title...
        this.log.update((l) => [`count is now ${value}`, ...l].slice(0, 5));
    });

    // 4. linkedSignal: writable, but RESET when its source changes
    protected readonly category = signal<'fruits' | 'vegetables'>('fruits');
    protected readonly products = computed(() =>
        this.category() === 'fruits' ? FRUITS : VEGETABLES,
    );
    protected readonly selected = linkedSignal(() => this.products()[0]); // first of the new list
    protected readonly quantity = signal(1);
    protected readonly total = computed(() => this.selected().price * this.quantity());

    // 5. Observable → signal (no subscribe, no unsubscribe)
    protected readonly now = toSignal(interval(1000).pipe(map(() => new Date())), {
        initialValue: new Date(),
    });

    protected reset(): void {
        this.count.set(0);
    }

    protected increment(): void {
        this.count.update((c) => c + 1);
    }
}
