```bash command
ng g p shared/pipes/truncate                 # truncate-pipe.ts, name: 'truncate'
ng g d shared/directives/highlight           # highlight.ts, selector: [appHighlight]
ng g d shared/directives/tip -p ui           # selector: [uiTip]
ng g d shared/directives/tip --selector=[tooltip]
ng g d shared/directives/highlight --type=directive  # highlight.directive.ts + HighlightDirective
# also: --skip-tests · --flat=false · --type-separator=. (pipe) · NgModule options like components
```

```ts truncate-pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'truncate',
})
export class TruncatePipe implements PipeTransform {
    transform(value: unknown, ...args: unknown[]): unknown {
        return null;
    }
}
```

```ts highlight.ts
import { Directive } from '@angular/core';

@Directive({
    selector: '[appHighlight]',
})
export class Highlight {}
```
