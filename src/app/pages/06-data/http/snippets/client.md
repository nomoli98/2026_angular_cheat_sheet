```ts app.config.ts
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(withFetch(), withInterceptors([tokenInterceptor]))],
};
```

```ts user.service.ts
@Service()
export class UserService {
    private readonly _http = inject(HttpClient);
    private readonly _url = `${environment.apiUrl}/people`;

    getAll(): Observable<UserResponse[]> {
        return this._http.get<UserEntity[]>(this._url).pipe(map((list) => list.map(UserMapper)));
    }

    getOne(id: number): Observable<UserResponse> {
        return this._http.get<UserEntity>(`${this._url}/${id}`).pipe(map(UserMapper));
    }

    search(q: string): Observable<UserEntity[]> {
        return this._http.get<UserEntity[]>(this._url, { params: { q } }); // ?q=...
    }

    create(body: RegisterRequest) {
        return this._http.post<UserEntity>(this._url, body);
    }
    replace(id: number, body: RegisterRequest) {
        return this._http.put<UserEntity>(`${this._url}/${id}`, body); // the WHOLE object
    }
    update(id: number, changes: Partial<RegisterRequest>) {
        return this._http.patch<UserEntity>(`${this._url}/${id}`, changes); // only some fields
    }
    delete(id: number) {
        return this._http.delete<void>(`${this._url}/${id}`);
    }
}
```

```ts component: subscribe
protected readonly users = signal<UserResponse[]>([]);
protected readonly loading = signal(false);
protected readonly error = signal<string | null>(null);

loadAll() {
    this.loading.set(true);
    this.error.set(null);
    this._userService.getAll().subscribe({
        next: (users) => {
            this.users.set(users);
            this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
            this.error.set(err.message);
            this.loading.set(false);
        },
    });
}
```

```ts component: async / await
import { firstValueFrom } from 'rxjs';

async save() {
    try {
        const user = await firstValueFrom(this._userService.create(this.form()));
        this._router.navigate(['/users', user.id]);
    } catch (err) {
        this.error.set((err as Error).message);
    }
}
```

```html component: async pipe
<!-- users$ = this._userService.getAll(); (+ AsyncPipe in imports) -->
@if (users$ | async; as users) { @for (u of users; track u.id) {
<li>{{ u.name }}</li>
} }
```
