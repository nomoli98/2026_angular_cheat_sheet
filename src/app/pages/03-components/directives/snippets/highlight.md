```ts highlight.directive.ts
import { Directive, input, signal } from '@angular/core';

@Directive({
    selector: '[appHighlight]', // [ ] = an attribute
    host: {
        '(mouseenter)': 'hovered.set(true)', // element events
        '(mouseleave)': 'hovered.set(false)',
        '[style.backgroundColor]': 'hovered() ? (appHighlight() || "yellow") : null', // element properties
    },
})
export class HighlightDirective {
    readonly appHighlight = input<string>(''); // same name as the selector
    protected readonly hovered = signal(false);
}
```

```html use it
<!-- + HighlightDirective in the component's imports -->
<p appHighlight>Yellow on hover</p>
<p appHighlight="lightgreen">Green on hover</p>
<p [appHighlight]="color()">From a signal</p>
```

```bash generate
ng g directive shared/directives/highlight
```
