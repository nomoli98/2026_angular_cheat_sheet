```html panel.component.html (child)
<div class="card">
    <div class="card-header">
        <!-- named slot + fallback -->
        <ng-content select="[panel-title]">Untitled panel</ng-content>
    </div>
    <div class="card-body">
        <!-- default slot: everything that matches no select -->
        <ng-content />
    </div>
    <div class="card-footer">
        <ng-content select="footer">No footer given</ng-content>
    </div>
</div>
```

```ts panel.component.ts (child)
import { Component, input } from '@angular/core';

@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
})
export class PanelComponent {
    readonly variant = input<'primary' | 'success' | 'danger'>('primary');
}
```

```html parent.component.html
<app-panel variant="success">
    <span panel-title>✅ All slots filled</span>

    <p>Default slot.</p>
    <button (click)="likes.update((l) => l + 1)">👍 {{ likes() }}</button>

    <footer>Footer written by the parent</footer>
</app-panel>

<!-- only the default slot → title and footer show their fallback -->
<app-panel variant="danger">
    <p>Only default content.</p>
</app-panel>
```
