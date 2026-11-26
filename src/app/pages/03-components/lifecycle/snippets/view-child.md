```html lifecycle.component.html
<input #nameInput class="form-control" />
<button (click)="focusInput()">Focus</button>

<app-ticker [label]="label()" />
<button (click)="resetTicker()">Reset the ticker</button>
```

```ts lifecycle.component.ts
import { Component, ElementRef, viewChild, viewChildren } from '@angular/core';
import { TickerComponent } from './ticker/ticker.component';

export class LifecycleComponent {
    // by template reference (#nameInput) → ElementRef
    private readonly _nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');

    // by component class → the instance
    private readonly _ticker = viewChild(TickerComponent);

    // always rendered (not in an @if)? no undefined:
    // private readonly _input = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');

    // every match
    private readonly _tickers = viewChildren(TickerComponent);

    focusInput() {
        this._nameInput()?.nativeElement.focus();
    }

    resetTicker() {
        this._ticker()?.reset(); // a public method of the child
    }
}
```

```ts contentChild (projected content)
// in a child that uses <ng-content>: grab what the PARENT projected
readonly title = contentChild<ElementRef>('title'); // <h3 #title> written by the parent
```
