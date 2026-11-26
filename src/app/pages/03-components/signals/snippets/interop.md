```ts Observable → signal
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map } from 'rxjs';

// subscribes now, unsubscribes when the component is destroyed
readonly now = toSignal(interval(1000).pipe(map(() => new Date())), {
    initialValue: new Date(),
});

// an HTTP call → undefined until the answer arrives
readonly users = toSignal(this._userService.getAll());
// with a starting value
readonly users = toSignal(this._userService.getAll(), { initialValue: [] });
```

```ts signal → Observable
import { toObservable } from '@angular/core/rxjs-interop';
import { debounceTime, switchMap } from 'rxjs';

readonly search = signal('');

// search box → wait 300 ms → call the API → back to a signal
readonly results = toSignal(
    toObservable(this.search).pipe(
        debounceTime(300),
        switchMap((q) => this._userService.search(q)),
    ),
    { initialValue: [] },
);
```
