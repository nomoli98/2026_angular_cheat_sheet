```html pipes.component.html
<!-- value | pipe : arg1 : arg2 -->
<p>{{ name | uppercase }}</p>
<p>{{ name | lowercase }}</p>
<p>{{ name | titlecase }}</p>

<p>{{ today | date }}</p>
<!-- Nov 26, 2026 -->
<p>{{ today | date: 'dd/MM/yyyy' }}</p>
<!-- 26/11/2026 -->
<p>{{ today | date: 'EEEE d MMMM, HH:mm' }}</p>
<p>{{ birthdate | date: 'longDate' }}</p>
<!-- works on '2000-09-22' too -->

<p>{{ price | currency }}</p>
<!-- $1,234.50 -->
<p>{{ price | currency: 'EUR' }}</p>
<!-- €1,234.50 -->
<p>{{ ratio | percent }}</p>
<!-- 42% -->
<p>{{ pi | number: '1.0-2' }}</p>
<!-- 3.14  (min int digits.min-max decimals) -->

<!-- debug: shows any object -->
<pre>{{ user | json }}</pre>

<!-- loop over an object -->
@for (entry of user | keyvalue; track entry.key) {
<li>{{ entry.key }}: {{ entry.value }}</li>
}

<!-- chain them: left to right -->
<p>{{ name | truncate: 8 | uppercase }}</p>
```

```ts pipes.component.ts
import { Component, signal } from '@angular/core';
import {
    CurrencyPipe,
    DatePipe,
    DecimalPipe,
    JsonPipe,
    KeyValuePipe,
    LowerCasePipe,
    PercentPipe,
    TitleCasePipe,
    UpperCasePipe,
} from '@angular/common';
import { TruncatePipe } from '@shared/pipes/truncate.pipe';

@Component({
    // each pipe must be imported, like a component
    imports: [
        UpperCasePipe,
        LowerCasePipe,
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
    protected readonly name = signal('bob martin');
    protected readonly today = new Date();
    protected readonly birthdate = '2000-09-22';
    protected readonly price = 1234.5;
    protected readonly ratio = 0.42;
    protected readonly pi = Math.PI;
    protected readonly user = { name: 'Bob', role: 'admin' };
}
```
