```html article.component.html
<!-- parsed as html, sanitized by Angular -->
<div [innerHTML]="article().body"></div>
```

```html what the browser gets
<!-- in:  <img src=x onerror="alert('hacked')"> <b>bold</b> <script>alert(1)</script> -->
<div><img src="x" /> <b>bold</b></div>
<!-- console: WARNING: sanitizing HTML stripped some content -->
```

```ts sanitize by hand
import { SecurityContext, inject } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

private readonly _sanitizer = inject(DomSanitizer);

// same cleaning as [innerHTML], e.g. before sending html to an export
const clean = this._sanitizer.sanitize(SecurityContext.HTML, userHtml) ?? '';
```
