import { Component } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import dockerfile from './snippets/dockerfile.md';
import nginx from './snippets/nginx.md';
import environment from './snippets/environment.md';
import run from './snippets/run.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-docker-angular',
    templateUrl: './docker-angular.component.html',
})
export class DockerAngularComponent {
    // page snippets
    protected readonly snippets = { dockerfile, nginx, environment, run };
}
