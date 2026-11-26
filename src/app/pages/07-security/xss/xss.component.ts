import { Component, inject, signal } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import interpolation from './snippets/interpolation.md';
import innerHtml from './snippets/inner-html.md';
import bypass from './snippets/bypass.md';
import urls from './snippets/urls.md';
import checklist from './snippets/checklist.md';

// what an attacker would type in a comment, a username, a bio...
const PAYLOAD = `<img src=x onerror="alert('hacked')"> <b>bold</b> <script>alert(1)</script>`;

// a constant WE wrote: the only kind of html you may ever bypass
const TRUSTED_HTML = `<span style="color: crimson; font-weight: bold">red text from an inline style</span>`;

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-xss',
    templateUrl: './xss.component.html',
})
export class XssComponent {
    // page snippets
    protected readonly snippets = { interpolation, innerHtml, bypass, urls, checklist };

    private readonly _sanitizer = inject(DomSanitizer);

    // 2. the "user input"
    protected readonly html = signal(PAYLOAD);

    protected reset(): void {
        this.html.set(PAYLOAD);
    }

    // 2c. bypass: off by default, and NEVER fed with html()
    protected readonly showBypass = signal(false);
    protected readonly trustedSource = TRUSTED_HTML;
    protected readonly trusted: SafeHtml = this._sanitizer.bypassSecurityTrustHtml(TRUSTED_HTML);

    // 3. urls: Angular prefixes dangerous ones with "unsafe:"
    protected readonly url = signal('javascript:alert(1)');
}
