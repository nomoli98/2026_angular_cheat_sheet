import { Directive, input, output } from '@angular/core';

// <button appConfirmClick="Delete Bob?" (confirmed)="delete()"> → asks first
@Directive({
    selector: '[appConfirmClick]',
    host: { '(click)': 'onClick()' },
})
export class ConfirmClickDirective {
    readonly appConfirmClick = input('Are you sure?');
    readonly confirmed = output<void>(); // only emitted on OK

    protected onClick(): void {
        if (confirm(this.appConfirmClick())) this.confirmed.emit();
    }
}
