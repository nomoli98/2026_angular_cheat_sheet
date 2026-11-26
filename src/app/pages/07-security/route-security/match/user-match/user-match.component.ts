import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// second 'match' route: the fallback for everybody
@Component({
    imports: [RouterLink],
    selector: 'app-user-match',
    templateUrl: './user-match.component.html',
})
export class UserMatchComponent {}
