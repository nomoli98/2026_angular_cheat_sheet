import { Component, isDevMode } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { environment } from '@env/environment';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import files from './snippets/files.md';
import config from './snippets/config.md';

@Component({
    imports: [CodeSnippetComponent, JsonPipe],
    selector: 'app-environments',
    templateUrl: './environments.component.html',
})
export class EnvironmentsComponent {
    // page snippets
    protected readonly snippets = { files, config };

    // the file Angular picked for THIS build
    protected readonly environment = environment;
    protected readonly devMode = isDevMode();
}
