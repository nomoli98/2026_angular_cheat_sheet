import { Component, computed, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';

// Live panel: the same route state read in every way from ACTIVATED_ROUTE.md
@Component({
    selector: 'app-activated-route',
    imports: [RouterLink, RouterLinkActive],
    templateUrl: './activated-route.component.html',
})
export class ActivatedRouteComponent {
    private readonly _activatedRoute = inject(ActivatedRoute);
    private readonly _router = inject(Router);

    protected readonly ids = [1, 2, 3, 4, 5];
    protected readonly tabs = ['details', 'reviews', 'photos'];

    // ── 1. The :id param, 4 ways ──────────────────────────────

    // 2.1 snapshot: read ONCE, when the component is created
    protected readonly _snapshotId = this._activatedRoute.snapshot.paramMap.get('id');

    // 2.2 subscribe: follows changes, cleaned up by takeUntilDestroyed
    protected readonly _subscribeId = signal<string | null>(null);

    // 2.3 toSignal: follows changes, cleans up by itself
    protected readonly _signalId = toSignal(
        this._activatedRoute.paramMap.pipe(map((params) => params.get('id'))),
        { requireSync: true },
    );

    // 2.4 input(): filled by withComponentInputBinding
    readonly id = input<string>();

    // ── 2. Query params ───────────────────────────────────────

    // with ActivatedRoute (the default is in the pipe)
    protected readonly _tabFromRoute = toSignal(
        this._activatedRoute.queryParamMap.pipe(map((q) => q.get('tab') ?? 'details')),
        { initialValue: 'details' },
    );

    // with input(): undefined when the param is NOT in the URL, so the default goes in a computed
    readonly tab = input<string>();
    readonly page = input<string>();
    protected readonly _tab = computed(() => this.tab() ?? 'details');
    protected readonly _page = computed(() => Number(this.page() ?? 1));

    // ── 3. Route data (static, from activated-route.routes.ts) ────────

    protected readonly _dataFromRoute = this._activatedRoute.snapshot.data;
    readonly heading = input<string>();
    readonly showBack = input(false);

    constructor() {
        // 2.2: in the constructor or ngOnInit, same thing
        this._activatedRoute.paramMap
            .pipe(takeUntilDestroyed(inject(DestroyRef)))
            .subscribe((params) => this._subscribeId.set(params.get('id')));
    }

    // Change a query param, keep the others (and stay on this page)
    protected setQuery(changes: { tab?: string | null; page?: number | null }): void {
        this._router.navigate([], {
            relativeTo: this._activatedRoute,
            queryParams: changes, // null = remove it from the URL
            queryParamsHandling: 'merge',
        });
    }
}
