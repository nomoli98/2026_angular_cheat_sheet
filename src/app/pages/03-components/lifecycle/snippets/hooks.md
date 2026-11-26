```ts ticker.component.ts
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

@Component({
    selector: 'app-ticker',
    template: `<p>{{ label() }}: {{ ticks() }} seconds alive</p>`,
})
export class TickerComponent implements OnInit, OnChanges, OnDestroy {
    readonly label = input.required<string>();
    protected readonly ticks = signal(0);

    constructor() {
        // 1. inject(), effect()... inputs NOT set yet

        // cleanup registered right where the thing is created
        const id = setInterval(() => this.ticks.update((t) => t + 1), 1000);
        inject(DestroyRef).onDestroy(() => clearInterval(id));

        // 4. the HTML is on the screen (browser only)
        afterNextRender(() => {
            /* focus, measure, start a chart library */
        });
    }

    // 2. each time an input changes (before ngOnInit the first time)
    ngOnChanges(changes: SimpleChanges): void {
        console.log(changes['label']?.previousValue, '→', changes['label']?.currentValue);
    }

    // 3. once, inputs ARE set
    ngOnInit(): void {
        console.log('label is', this.label());
    }

    // 5. removed from the page (@if false, navigation...)
    ngOnDestroy(): void {}
}
```

```ts unsubscribe automatically
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

constructor() {
    // in the constructor / a field: no argument needed
    this._route.paramMap.pipe(takeUntilDestroyed()).subscribe((p) => this.id.set(p.get('id')));
}

// elsewhere (ngOnInit, a method): pass the DestroyRef
private readonly _destroyRef = inject(DestroyRef);
ngOnInit() {
    obs$.pipe(takeUntilDestroyed(this._destroyRef)).subscribe();
}
```
