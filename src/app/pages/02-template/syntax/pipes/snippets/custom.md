```bash generate
ng g pipe shared/pipes/truncate
```

```ts truncate.pipe.ts
import { Pipe, PipeTransform } from '@angular/core';

// {{ text | truncate }}   ·   {{ text | truncate: 5 : '...' }}
@Pipe({ name: 'truncate' }) // the name used in the template
export class TruncatePipe implements PipeTransform {
    // 1st param = the value on the left of |, the others = the : args
    transform(value: string | null | undefined, max = 20, ending = '…'): string {
        if (!value) return '';
        return value.length > max ? value.slice(0, max).trimEnd() + ending : value;
    }
}
```

```html use it
<!-- + TruncatePipe in the component's imports -->
<p>{{ description() | truncate }}</p>
<p>{{ description() | truncate: 10 : '...' }}</p>
```
