import { Component, signal } from '@angular/core';
import {
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    JsonPipe,
    KeyValuePipe,
    PercentPipe,
    TitleCasePipe,
    UpperCasePipe,
} from '@angular/common';
import { RouterLink } from '@angular/router';
import { TruncatePipe } from '@shared/pipes/truncate.pipe';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import builtIn from './snippets/built-in.md';
import custom from './snippets/custom.md';

@Component({
    imports: [
        CodeSnippetComponent,
        RouterLink,
        UpperCasePipe,
        TitleCasePipe,
        DatePipe,
        CurrencyPipe,
        PercentPipe,
        DecimalPipe,
        JsonPipe,
        KeyValuePipe,
        TruncatePipe,
    ],
    selector: 'app-pipes',
    templateUrl: './pipes.component.html',
})
export class PipesComponent {
    // page snippets
    protected readonly snippets = { builtIn, custom };

    protected readonly name = signal('bob martin');
    protected readonly description = signal(
        'Angular pipes format a value for display without changing the value itself.',
    );
    protected readonly max = signal(20);
    protected readonly today = new Date();
    protected readonly birthdate = '2000-09-22';
    protected readonly price = 1234.5;
    protected readonly ratio = 0.42;
    protected readonly pi = Math.PI;
    protected readonly user = { name: 'Bob', role: 'admin' };
}
