import { Component } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import newProject from './snippets/new.md';
import generate from './snippets/generate.md';
import build from './snippets/build.md';
import structure from './snippets/structure.md';
import component from './snippets/component.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-cli',
    templateUrl: './cli.component.html',
})
export class CliComponent {
    // page snippets
    protected readonly snippets = { newProject, generate, build, structure, component };
}
