import { Component, inject } from '@angular/core';
import { CounterService } from './counter.service';

// its OWN CounterService (providers), not shared with its siblings
@Component({
    selector: 'app-local-counter',
    providers: [CounterService],
    template: `
        <button type="button" class="btn btn-sm btn-outline-success" (click)="counter.increment()">
            My own counter: {{ counter.count() }}
        </button>
    `,
})
export class LocalCounterComponent {
    protected readonly counter = inject(CounterService);
}
