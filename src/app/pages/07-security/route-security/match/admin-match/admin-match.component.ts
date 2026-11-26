import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// first 'match' route: adminMatchGuard said true
@Component({
    imports: [RouterLink],
    selector: 'app-admin-match',
    templateUrl: './admin-match.component.html',
})
export class AdminMatchComponent {}
