import { Component } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import anatomy from './snippets/anatomy.md';
import commands from './snippets/commands.md';
import small from './snippets/small.md';
import full from './snippets/full.md';
import devProxy from './snippets/dev-proxy.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-docker-compose',
    templateUrl: './docker-compose.component.html',
})
export class DockerComposeComponent {
    // page snippets
    protected readonly snippets = { anatomy, commands, small, full, devProxy };
}
