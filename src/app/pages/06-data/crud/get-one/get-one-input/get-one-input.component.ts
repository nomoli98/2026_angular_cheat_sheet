import { Component, inject, input, numberAttribute } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { UserController } from '@core/controllers/user.controller';
import { GetOneViewComponent } from '../get-one-view/get-one-view.component';
import { LOADING, loadUser } from '../get-one.state';

// Option C: input() + withComponentInputBinding() (in app.config.ts). No ActivatedRoute.
@Component({
    selector: 'app-get-one-input',
    imports: [GetOneViewComponent],
    templateUrl: './get-one-input.component.html',
})
export class GetOneInputComponent {
    private readonly _userController = inject(UserController);

    readonly id = input.required({ transform: numberAttribute }); // ':id' → id, '42' → 42, 'abc' → NaN

    protected readonly _state = toSignal(
        toObservable(this.id).pipe(switchMap((id) => loadUser(this._userController, id))),
        { initialValue: LOADING },
    );
}
