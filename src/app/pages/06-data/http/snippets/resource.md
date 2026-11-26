```ts user-detail.component.ts
import { Component, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { environment } from '@env/environment';

@Component({ ... })
export class UserDetailComponent {
    protected readonly id = signal(1);

    // GET again each time id() changes (the previous request is cancelled)
    protected readonly user = httpResource<UserResponse>(
        () => `${environment.apiUrl}/people/${this.id()}`,
        { parse: (raw) => UserMapper(raw as UserEntity) }, // optional: map the answer
    );

    // return undefined → no request (e.g. nothing selected yet)
    protected readonly maybe = httpResource<UserResponse>(() =>
        this.id() ? `${environment.apiUrl}/people/${this.id()}` : undefined,
    );
}
```

```html user-detail.component.html
@if (user.isLoading()) {
<p>Loading...</p>
} @else if (user.error()) {
<p class="text-danger">Could not load the user.</p>
} @else if (user.hasValue()) {
<h3>{{ user.value().name }}</h3>
}

<button (click)="user.reload()">Reload</button>
```

```ts with params / headers
// a request object instead of a URL
readonly users = httpResource<UserEntity[]>(() => ({
    url: `${environment.apiUrl}/people`,
    params: { role: this.role() },
}), { defaultValue: [] }); // value() is [] instead of undefined while loading
```

```ts with a route param
// /users/:id + withComponentInputBinding() → the id arrives as an input
readonly id = input.required<string>();
readonly user = httpResource<UserResponse>(() => `${environment.apiUrl}/people/${this.id()}`);
```
