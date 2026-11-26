```bash command
# only for old projects that still use NgModules
ng g c pages/old --standalone=false                # adds standalone: false
ng g c pages/old --standalone=false -m app         # -m: declare it in app.module.ts
ng g c pages/old --standalone=false --export       # also add it to the module's exports
ng g c pages/old --standalone=false --skip-import  # don't touch any module
```

```ts old.ts (--standalone=false)
import { Component } from '@angular/core';

@Component({
    selector: 'app-old',
    standalone: false,
    templateUrl: './old.html',
})
export class Old {}
```
