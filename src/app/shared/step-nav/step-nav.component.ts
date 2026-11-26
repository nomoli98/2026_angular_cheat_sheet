import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { FLAT_PATH, LEARNING_PATH } from '@pages/@index/learning-path';

// "← previous · Step 3 · Components · next →" under every page of the learning path
@Component({
    imports: [RouterLink],
    selector: 'app-step-nav',
    templateUrl: './step-nav.component.html',
})
export class StepNavComponent {
    private readonly _router = inject(Router);

    // the URL without ?query / #fragment, updated after each navigation
    private readonly _path = toSignal(
        this._router.events.pipe(
            filter((e) => e instanceof NavigationEnd),
            map(() => this._router.url.split(/[?#]/)[0]),
        ),
        { initialValue: this._router.url.split(/[?#]/)[0] },
    );

    // the page of the path we are on (also matches /data/crud/get-one/route/1 → /data/crud/get-one)
    private readonly _index = computed(() => {
        const path = this._path();
        let best = -1;
        FLAT_PATH.forEach((page, i) => {
            const match = path === page.path || path.startsWith(page.path + '/');
            if (match && (best === -1 || page.path.length > FLAT_PATH[best].path.length)) best = i;
        });
        return best;
    });

    protected readonly page = computed(() => FLAT_PATH[this._index()]);
    protected readonly previous = computed(() => FLAT_PATH[this._index() - 1]);
    protected readonly next = computed(() => FLAT_PATH[this._index() + 1]);
    protected readonly total = LEARNING_PATH.length;
}
