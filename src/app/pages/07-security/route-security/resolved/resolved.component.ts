import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserResponse } from '@core/responses/user.response';

// resolve: { user: userResolver } → the user is already loaded when the page opens
@Component({
    imports: [RouterLink],
    selector: 'app-resolved',
    templateUrl: './resolved.component.html',
})
export class ResolvedComponent {
    // the :id param and the resolved data both arrive as inputs (withComponentInputBinding)
    readonly id = input.required<string>();
    readonly user = input<UserResponse | null>(null);

    protected readonly previous = computed(() => Math.max(1, Number(this.id()) - 1));
    protected readonly next = computed(() => Number(this.id()) + 1);
}
