```bash command
ng g c pages/live -c Eager            # -c: change detection (OnPush = default | Eager)
ng g c pages/widget -v ShadowDom      # -v: view encapsulation (Emulated = default | None | ShadowDom)
```

```ts live.ts (-c Eager -v ShadowDom)
import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    encapsulation: ViewEncapsulation.ShadowDom,
    imports: [],
    selector: 'app-live',
    styleUrl: './live.css',
    templateUrl: './live.html',
})
export class Live {}
```
