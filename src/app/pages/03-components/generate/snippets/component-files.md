```bash command
ng g c pages/tiny -t -s --skip-tests   # 1 file: template + styles inside the .ts
ng g c pages/home --style=none         # no stylesheet (css | scss | sass | less | none)
ng g c pages/home --style=scss -b      # -b = --display-block: adds :host { display: block; }
ng g c pages/flat --flat               # no pages/flat/ folder: files go straight in pages/
ng g c pages/home --ng-html            # template named home.ng.html instead of home.html
```

```ts tiny.ts (-t -s)
import { Component } from '@angular/core';

@Component({
    imports: [],
    selector: 'app-tiny',
    styles: ``,
    template: ` <p>tiny works!</p> `,
})
export class Tiny {}
```

```css home.scss (-b)
:host {
    display: block;
}
```

```bash --flat
# without --flat           with --flat
# pages/                   pages/
#   flat/                    flat.ts
#     flat.ts                flat.html
#     flat.html              flat.css
#     flat.css
```
