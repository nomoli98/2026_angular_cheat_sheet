```ts confirm-click.directive.ts
import { Directive, input, output } from '@angular/core';

@Directive({
    selector: '[appConfirmClick]',
    host: { '(click)': 'onClick()' },
})
export class ConfirmClickDirective {
    readonly appConfirmClick = input('Are you sure?'); // the question
    readonly confirmed = output<void>(); // emitted only on OK

    protected onClick(): void {
        if (confirm(this.appConfirmClick())) this.confirmed.emit();
    }
}
```

```html use it
<button [appConfirmClick]="'Delete ' + name + '?'" (confirmed)="remove(name)">Delete</button>
```
