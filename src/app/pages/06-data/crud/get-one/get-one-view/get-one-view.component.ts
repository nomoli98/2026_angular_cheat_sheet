import { Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { isAdmin } from '@core/controllers/permissions';
import { GetOneState } from '../get-one.state';

// Shared view for option B and C: they only differ in HOW they read the id
@Component({
    selector: 'app-get-one-view',
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './get-one-view.component.html',
})
export class GetOneViewComponent {
    private readonly _authService = inject(AuthService);

    readonly heading = input.required<string>();
    readonly basePath = input.required<string>(); // '/data/crud/get-one/route' or '/data/crud/get-one/input'
    readonly id = input.required<number>();
    readonly state = input.required<GetOneState>();

    protected readonly _isAdmin = computed(() => isAdmin(this._authService.currentUser()));

    // 99 = not found, 'abc' = not a number
    protected readonly ids: (number | string)[] = [1, 2, 3, 4, 5, 99, 'abc'];
}
