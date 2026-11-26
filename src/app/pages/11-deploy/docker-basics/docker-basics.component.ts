import { Component } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import install from './snippets/install.md';
import dockerfile from './snippets/dockerfile.md';
import commands from './snippets/commands.md';
import cleanup from './snippets/cleanup.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-docker-basics',
    templateUrl: './docker-basics.component.html',
})
export class DockerBasicsComponent {
    // page snippets
    protected readonly snippets = { install, dockerfile, commands, cleanup };
}
