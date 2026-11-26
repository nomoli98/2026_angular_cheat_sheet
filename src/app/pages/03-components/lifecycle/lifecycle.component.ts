import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { LifecycleLog } from './lifecycle-log';
import { TickerComponent } from './ticker/ticker.component';
import hooks from './snippets/hooks.md';
import viewChildCode from './snippets/view-child.md';

@Component({
    imports: [CodeSnippetComponent, TickerComponent],
    providers: [LifecycleLog], // a fresh log for this page (and its children)
    selector: 'app-lifecycle',
    templateUrl: './lifecycle.component.html',
})
export class LifecycleComponent {
    // page snippets
    protected readonly snippets = { hooks, viewChildCode };

    protected readonly log = inject(LifecycleLog);
    protected readonly show = signal(true);
    protected readonly label = signal('Ticker');

    // #nameInput in the template → an ElementRef (undefined while not rendered)
    private readonly _nameInput = viewChild<ElementRef<HTMLInputElement>>('nameInput');
    // a child component → its instance: call its public methods
    private readonly _ticker = viewChild(TickerComponent);

    protected focusInput(): void {
        this._nameInput()?.nativeElement.focus();
    }

    protected resetTicker(): void {
        this._ticker()?.reset();
    }
}
