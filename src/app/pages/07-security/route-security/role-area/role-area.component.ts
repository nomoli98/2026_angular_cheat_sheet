import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '@core/services/auth.service';
import { RoleEnum } from '@core/enums/role.enum';

// roleGuard + data: { roles: [ADMIN] }
@Component({
    imports: [RouterLink],
    selector: 'app-role-area',
    templateUrl: './role-area.component.html',
})
export class RoleAreaComponent {
    protected readonly auth = inject(AuthService);

    // route data arrives as an input too (withComponentInputBinding)
    readonly roles = input<RoleEnum[]>([]);
}
