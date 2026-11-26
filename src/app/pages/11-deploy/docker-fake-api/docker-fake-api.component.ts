import { Component } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import pkg from './snippets/package.md';
import dockerfile from './snippets/dockerfile.md';
import run from './snippets/run.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-docker-fake-api',
    templateUrl: './docker-fake-api.component.html',
})
export class DockerFakeApiComponent {
    // page snippets
    protected readonly snippets = { pkg, dockerfile, run };
}
