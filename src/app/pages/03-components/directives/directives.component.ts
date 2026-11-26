import { Component, signal } from '@angular/core';
import { HighlightDirective } from '@shared/directives/highlight.directive';
import { AutofocusDirective } from '@shared/directives/autofocus.directive';
import { ConfirmClickDirective } from '@shared/directives/confirm-click.directive';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import highlight from './snippets/highlight.md';
import autofocus from './snippets/autofocus.md';
import confirmClick from './snippets/confirm-click.md';

@Component({
    // a directive is imported like a component
    imports: [CodeSnippetComponent, HighlightDirective, AutofocusDirective, ConfirmClickDirective],
    selector: 'app-directives',
    templateUrl: './directives.component.html',
})
export class DirectivesComponent {
    // page snippets
    protected readonly snippets = { highlight, autofocus, confirmClick };

    protected readonly color = signal('#9ec5fe');
    protected readonly items = signal(['Bob', 'Alice', 'Charlie']);

    protected remove(name: string): void {
        this.items.update((list) => list.filter((n) => n !== name));
    }
}
