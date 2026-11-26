```ts signals.component.ts
import { computed, signal } from '@angular/core';

readonly count = signal(0);

// re-computed only when count changes, read-only
readonly double = computed(() => this.count() * 2);
readonly isBig = computed(() => this.count() >= 5);
```

```ts real-life examples
// a filtered list
readonly search = signal('');
readonly filtered = computed(() =>
    this.users().filter((u) => u.name.toLowerCase().includes(this.search().toLowerCase())),
);

// a total
readonly total = computed(() => this.cart().reduce((sum, i) => sum + i.price * i.qty, 0));

// a permission (re-computed when the user logs in/out)
readonly isAdmin = computed(() => this._auth.currentUser()?.role === 'admin');
```

```html signals.component.html
<p>double = {{ double() }}</p>
@if (isBig()) {
<p>That's a big number!</p>
}
```
