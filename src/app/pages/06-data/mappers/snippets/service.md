```ts user.service.ts
import { map, Observable } from 'rxjs';
import { UserMapper } from '@core/mapper/user.mapper';

@Service()
export class UserService {
    private readonly _http = inject(HttpClient);
    private readonly _url = `${environment.apiUrl}/people`;

    // one object: map(UserMapper)
    getOne(id: number): Observable<UserResponse> {
        return this._http.get<UserEntity>(`${this._url}/${id}`).pipe(map(UserMapper));
    }

    // a list: map the array inside
    getAll(): Observable<UserResponse[]> {
        return this._http.get<UserEntity[]>(this._url).pipe(map((users) => users.map(UserMapper)));
    }
}
```

```ts with httpResource
readonly user = httpResource<UserResponse>(() => `${this._url}/${this.id()}`, {
    parse: (raw) => UserMapper(raw as UserEntity),
});
```
