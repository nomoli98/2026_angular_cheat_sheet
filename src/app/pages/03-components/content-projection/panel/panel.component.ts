import { Component, input } from '@angular/core';

// a reusable box: the PARENT decides what goes inside
@Component({
    selector: 'app-panel',
    templateUrl: './panel.component.html',
})
export class PanelComponent {
    readonly variant = input<'primary' | 'success' | 'danger'>('primary');
}
