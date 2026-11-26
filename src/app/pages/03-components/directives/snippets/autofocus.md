```ts autofocus.directive.ts
import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

@Directive({ selector: '[appAutofocus]' })
export class AutofocusDirective {
    constructor() {
        const el: HTMLElement = inject(ElementRef).nativeElement; // the element it's on
        afterNextRender(() => el.focus()); // once it's on the screen
    }
}
```

```html use it
<input appAutofocus class="form-control" />
```
