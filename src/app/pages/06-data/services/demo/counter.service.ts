import { Service, signal } from '@angular/core';

// NOT app-wide: each component that lists it in `providers` gets its own instance
@Service({ autoProvided: false })
export class CounterService {
    readonly count = signal(0);

    increment(): void {
        this.count.update((c) => c + 1);
    }
}
