import { Directive, input, signal } from '@angular/core';

// <p appHighlight>  ·  <p appHighlight="lightgreen">  → coloured background on hover
@Directive({
    selector: '[appHighlight]',
    host: {
        // listen to the element's events
        '(mouseenter)': 'hovered.set(true)',
        '(mouseleave)': 'hovered.set(false)',
        // bind the element's properties
        '[style.backgroundColor]': 'hovered() ? (appHighlight() || "yellow") : null',
        '[style.transition]': '"background-color 0.2s"',
    },
})
export class HighlightDirective {
    // same name as the selector → <p appHighlight="red">
    readonly appHighlight = input<string>('');
    protected readonly hovered = signal(false);
}
