import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { UserController } from '@core/controllers/user.controller';
import { GetOneViewComponent } from '../get-one-view/get-one-view.component';
import { LOADING, loadUser } from '../get-one.state';

// Option B: ActivatedRoute + switchMap + toSignal
@Component({
    selector: 'app-get-one-route',
    imports: [GetOneViewComponent],
    templateUrl: './get-one-route.component.html',
})
export class GetOneRouteComponent {
    private readonly _activatedRoute = inject(ActivatedRoute);
    private readonly _userController = inject(UserController);

    // ':id' as a number (the URL only has strings)
    private readonly _id$ = this._activatedRoute.paramMap.pipe(
        map((params) => Number(params.get('id'))),
    );

    protected readonly _id = toSignal(this._id$, { requireSync: true }); // paramMap has a value right away

    protected readonly _state = toSignal(
        this._id$.pipe(switchMap((id) => loadUser(this._userController, id))), // new id → drops the old answer
        { initialValue: LOADING },
    );
}
