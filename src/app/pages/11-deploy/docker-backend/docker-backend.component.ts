import { Component } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import pom from './snippets/pom.md';
import dockerfile from './snippets/dockerfile.md';
import compose from './snippets/compose.md';
import cors from './snippets/cors.md';
import run from './snippets/run.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-docker-backend',
    templateUrl: './docker-backend.component.html',
})
export class DockerBackendComponent {
    // page snippets
    protected readonly snippets = { pom, dockerfile, compose, cors, run };
}
