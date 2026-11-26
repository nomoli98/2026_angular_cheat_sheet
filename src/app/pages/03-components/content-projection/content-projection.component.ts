import { Component, signal } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { PanelComponent } from './panel/panel.component';
import projection from './snippets/projection.md';

@Component({
    imports: [CodeSnippetComponent, PanelComponent],
    selector: 'app-content-projection',
    templateUrl: './content-projection.component.html',
})
export class ContentProjectionComponent {
    // page snippets
    protected readonly snippets = { projection };

    protected readonly likes = signal(0);
}
