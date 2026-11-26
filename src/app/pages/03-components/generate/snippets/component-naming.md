```bash command
ng g c pages/home --type=component       # home.component.ts + class HomeComponent
ng g c pages/card --type=container --add-type-to-class-name=false
                                         # card.container.ts + class Card
ng g c pages/box -p foo                  # selector: foo-box   (default prefix: app)
ng g c pages/box --selector=my-box       # selector: my-box    (wins over -p)
ng g c pages/dialog --skip-selector      # no selector: only opened by the router or by code
ng g c pages/admin --export-default      # export default class Admin
```

```ts home.component.ts (--type=component)
import { Component } from '@angular/core';

@Component({
    imports: [],
    selector: 'app-home',
    styleUrl: './home.component.css',
    templateUrl: './home.component.html',
})
export class HomeComponent {}
```

```ts admin.ts (--export-default --skip-selector)
import { Component } from '@angular/core';

@Component({
    imports: [],
    styleUrl: './admin.css',
    templateUrl: './admin.html',
})
export default class Admin {}
```

```ts admin.routes.ts (why export default)
// with a default export, loadComponent doesn't need .then((m) => m.Admin)
{ path: 'admin', loadComponent: () => import('./admin') }
```
