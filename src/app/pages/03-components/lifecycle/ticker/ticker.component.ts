import {
    afterNextRender,
    Component,
    DestroyRef,
    inject,
    input,
    OnChanges,
    OnDestroy,
    OnInit,
    signal,
    SimpleChanges,
} from '@angular/core';
import { LifecycleLog } from '../lifecycle-log';

// logs every lifecycle step into LifecycleLog
@Component({
    selector: 'app-ticker',
    template: `<p class="mb-0">
        {{ label() }}: <strong>{{ ticks() }}</strong> seconds alive
    </p>`,
})
export class TickerComponent implements OnInit, OnChanges, OnDestroy {
    readonly label = input.required<string>();
    protected readonly ticks = signal(0);

    private readonly _log = inject(LifecycleLog);

    constructor() {
        // inputs are NOT set yet here
        this._log.add('constructor: inputs not ready');

        // a timer: cleaned up when the component is destroyed
        const id = setInterval(() => this.ticks.update((t) => t + 1), 1000);
        inject(DestroyRef).onDestroy(() => {
            clearInterval(id);
            this._log.add('DestroyRef.onDestroy: timer cleared');
        });

        // the DOM exists (browser only): measure, focus, start a chart library...
        afterNextRender(() => this._log.add('afterNextRender: the HTML is on the screen'));
    }

    ngOnChanges(changes: SimpleChanges): void {
        const label = changes['label'];
        this._log.add(
            `ngOnChanges: label "${label?.previousValue ?? '(none)'}" → "${label?.currentValue}"`,
        );
    }

    ngOnInit(): void {
        // inputs ARE set: first API call goes here (or use httpResource)
        this._log.add(`ngOnInit: label = "${this.label()}"`);
    }

    ngOnDestroy(): void {
        this._log.add('ngOnDestroy');
    }

    // called by the parent through viewChild()
    reset(): void {
        this.ticks.set(0);
        this._log.add('reset() called by the parent (viewChild)');
    }
}
