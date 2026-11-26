import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import basics from './snippets/basics.md';
import component from './snippets/component.md';
import componentFiles from './snippets/component-files.md';
import componentNaming from './snippets/component-naming.md';
import componentBehaviour from './snippets/component-behaviour.md';
import componentModules from './snippets/component-modules.md';
import service from './snippets/service.md';
import guard from './snippets/guard.md';
import interceptorResolver from './snippets/interceptor-resolver.md';
import pipeDirective from './snippets/pipe-directive.md';
import types from './snippets/types.md';
import project from './snippets/project.md';
import defaults from './snippets/defaults.md';

@Component({
    imports: [CodeSnippetComponent, RouterLink],
    selector: 'app-generate',
    templateUrl: './generate.component.html',
})
export class GenerateComponent {
    // page snippets
    protected readonly snippets = {
        basics,
        component,
        componentFiles,
        componentNaming,
        componentBehaviour,
        componentModules,
        service,
        guard,
        interceptorResolver,
        pipeDirective,
        types,
        project,
        defaults,
    };
}
