import { Component, inject, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap, tap } from 'rxjs';
import { environment } from '@env/environment';
import { UserEntity } from '@core/entities/user.entity';
import { UserResponse } from '@core/responses/user.response';
import { UserMapper } from '@core/mapper/user.mapper';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import resource from './snippets/resource.md';
import client from './snippets/client.md';
import rxjs from './snippets/rxjs.md';
import errors from './snippets/errors.md';

@Component({
    imports: [CodeSnippetComponent],
    selector: 'app-http',
    templateUrl: './http.component.html',
})
export class HttpComponent {
    // page snippets
    protected readonly snippets = { resource, client, rxjs, errors };

    private readonly _http = inject(HttpClient);
    private readonly _url = `${environment.apiUrl}/people`;

    // 1. httpResource: GET again each time id() changes. value / isLoading / error are signals
    protected readonly id = signal(1);
    protected readonly user = httpResource<UserResponse>(() => `${this._url}/${this.id()}`, {
        parse: (raw) => UserMapper(raw as UserEntity), // never keep the password
    });

    // 2. HttpClient + subscribe, with loading / error states by hand
    protected readonly users = signal<UserResponse[]>([]);
    protected readonly loading = signal(false);
    protected readonly error = signal<string | null>(null);

    protected loadAll(fail = false): void {
        this.loading.set(true);
        this.error.set(null);
        this._http
            .get<UserEntity[]>(fail ? `${environment.apiUrl}/nope` : this._url)
            .pipe(map((list) => list.map(UserMapper)))
            .subscribe({
                next: (users) => {
                    this.users.set(users);
                    this.loading.set(false);
                },
                error: (err: HttpErrorResponse) => {
                    this.error.set(this.message(err));
                    this.users.set([]);
                    this.loading.set(false);
                },
            });
    }

    // 3. RxJS: search box → wait 300 ms → cancel the previous call → GET
    protected readonly query = signal('');
    protected readonly searching = signal(false);
    protected readonly results = toSignal(
        toObservable(this.query).pipe(
            debounceTime(300), // wait until the user stops typing
            distinctUntilChanged(), // same text → no new call
            tap(() => this.searching.set(true)),
            switchMap((q) =>
                q.trim()
                    ? this._http.get<UserEntity[]>(this._url, { params: { q } }).pipe(
                          map((list) => list.map(UserMapper)),
                          catchError(() => of([])), // an error must not kill the stream
                      )
                    : of([]),
            ),
            tap(() => this.searching.set(false)),
        ),
        { initialValue: [] },
    );

    // status 0 = the request never reached a server
    protected message(err: unknown): string {
        if (err instanceof HttpErrorResponse) {
            if (err.status === 0) return 'The API is not running: start it with npm run dev';
            return `${err.status} ${err.statusText || 'error'}`;
        }
        return (err as Error)?.message ?? 'unknown error';
    }
}
