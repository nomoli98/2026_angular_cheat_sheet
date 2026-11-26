```ts theme.service.ts
import { effect, Service, signal } from '@angular/core';

@Service()
export class ThemeService {
    readonly theme = signal<'light' | 'dark'>('light');

    constructor() {
        // runs once at start, then each time theme() changes
        effect(() => {
            const theme = this.theme();
            document.documentElement.setAttribute('data-bs-theme', theme);
            localStorage.setItem('theme', theme);
        });
    }
}
```

```ts in a component (field)
// a field works too: effect() must be created in an injection context
// (constructor or field initializer), and is destroyed with the component
private readonly _title = effect(() => {
    document.title = `${this.count()} items`;
});
```

```ts ❌ don't
// ❌ computing a value in an effect → use computed()
effect(() => this.double.set(this.count() * 2));
readonly double = computed(() => this.count() * 2); // ✅

// ❌ copying an input into a signal → use linkedSignal()
effect(() => this.selected.set(this.items()[0]));
readonly selected = linkedSignal(() => this.items()[0]); // ✅
```
