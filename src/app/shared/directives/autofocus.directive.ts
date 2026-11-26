import { afterNextRender, Directive, ElementRef, inject } from '@angular/core';

// <input appAutofocus /> → focused as soon as it is on the screen
@Directive({ selector: '[appAutofocus]' })
export class AutofocusDirective {
    constructor() {
        const el: HTMLElement = inject(ElementRef).nativeElement; // the element it's on
        afterNextRender(() => el.focus());
    }
}
