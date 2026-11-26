```ts counter.service.ts
import { Service, signal } from '@angular/core';

@Service({ autoProvided: false }) // NOT available until someone lists it in providers
export class CounterService {
    readonly count = signal(0);
    increment() {
        this.count.update((c) => c + 1);
    }
}
// older syntax: @Injectable() (without providedIn)
```

```ts local-counter.component.ts
@Component({
    selector: 'app-local-counter',
    providers: [CounterService], // a NEW instance for this component (+ its children)
    template: `<button (click)="counter.increment()">{{ counter.count() }}</button>`,
})
export class LocalCounterComponent {
    protected readonly counter = inject(CounterService);
}
```

```ts other places to provide
// app.config.ts → whole app (Angular's own: router, HttpClient...)
providers: [provideRouter(routes), provideHttpClient()]

// a route → only the pages of this feature
{ path: 'admin', providers: [AdminService], loadChildren: ... }
```
