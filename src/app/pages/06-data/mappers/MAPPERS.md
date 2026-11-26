# Mappers

> 📖 **Further reading:** [RxJS `map`](https://rxjs.dev/api/operators/map) · [TypeScript utility types](https://www.typescriptlang.org/docs/handbook/utility-types.html)

Step 6 of the learning path. The API's data is shaped for the **database**, your components want it shaped for the **screen**. A mapper is a small function that turns one into the other, in **one place**.

Demo page: `/data/mappers` (the same user as entity → response → card). Code: `src/app/core/mapper/`.

---

## 1. Why

| Type              | Folder            | Is                                                    |
| ----------------- | ----------------- | ----------------------------------------------------- |
| `UserEntity`      | `core/entities/`  | exactly what the API sends back (has the `password`!) |
| `RegisterRequest` | `core/requests/`  | what you **send** (form → API)                        |
| `UserResponse`    | `core/responses/` | what services **return** to components                |
| `UserCard`        | `core/mapper/`    | a view model: what **one** template needs             |

```
form ──RegisterRequest──▶ service ──HTTP──▶ API
component ◀──UserResponse── UserMapper ◀── UserEntity
```

What you get:

- **Safety:** the password never spreads through the app.
- **One place to change:** the API renames `name` → `full_name`? Fix the mapper, not 20 templates.
- **Clean types:** components get `Date`s and numbers, not strings and `null`s.

---

## 2. Write a mapper

```ts
export function UserMapper(user: UserEntity): UserResponse {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        birthdate: user.birthdate,
        height: user.height,
        gender: user.gender,
        subscription: user.subscription,
        role: user.role,
    };
}
```

- A **plain function**: no class, no `inject()`.
- **Field by field.** `{ ...user }` copies everything, password included. TypeScript won't complain (extra properties are allowed), so be explicit.

### Common conversions

| API sends                | Mapper does                         |
| ------------------------ | ----------------------------------- |
| `product_name` (snake)   | `name: p.product_name`              |
| `"42"` (string id)       | `id: Number(p.id)`                  |
| `null`                   | `name: p.name ?? 'Unnamed'`         |
| `"2026-11-26T10:00:00Z"` | `createdAt: new Date(p.created_at)` |
| `4250` (cents)           | `price: p.price_cents / 100`        |
| `"a,b,c"`                | `tags: p.tags?.split(',') ?? []`    |

---

## 3. Use it in the service

Map **right after the HTTP call**, so no component ever sees an entity:

```ts
getOne(id: number): Observable<UserResponse> {
    return this._http.get<UserEntity>(`${this._url}/${id}`).pipe(map(UserMapper));
}

getAll(): Observable<UserResponse[]> {
    return this._http.get<UserEntity[]>(this._url).pipe(map((users) => users.map(UserMapper)));
}
```

With `httpResource`: `{ parse: (raw) => UserMapper(raw as UserEntity) }`.

See `core/services/user.service.ts` and `auth.service.ts`.

---

## 4. View models

Pre-compute what one template needs:

```ts
export function UserCardMapper(user: UserResponse, today: Date = new Date()): UserCard {
    return {
        id: user.id,
        name: user.name,
        initials: 'BM',
        age: ageOn(user.birthdate, today),
        height: `${(user.height / 100).toFixed(2)} m`,
        isAdmin: user.role === RoleEnum.ADMIN,
    };
}
```

```ts
protected readonly card = computed(() => UserCardMapper(this.user()));
```

Pass "outside" values (`today`, the current user, a setting) as **parameters**: the mapper stays pure and testable.

---

## 5. The other way: form → request

```ts
export function RegisterRequestMapper(form: RegisterForm): RegisterRequest {
    return {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password, // never trim a password
        height: Number(form.height),
        // ...
        // confirmPassword: not sent
    };
}
```

---

## 6. Test it

Pure function → no TestBed, no mocks: `core/mapper/user.mapper.spec.ts`.

```ts
it('never copies the password', () => {
    expect('password' in UserMapper(ENTITY)).toBe(false);
});
```

---

## ⚠️ Not a security feature

The API **still sent** the password (open the Network tab). Hiding it in the front end only stops it from spreading in your code. The real fix: the server never sends it. See [CONTROLLER.md](../../../core/controllers/CONTROLLER.md) and [AUTHORIZATION.md](../../07-security/authorization/AUTHORIZATION.md).

---

## 🐛 Troubleshooting

### `Type 'UserEntity[]' is not assignable to type 'UserResponse'`

You used `map(UserMapper)` on a list. Use `map((list) => list.map(UserMapper))`.

### The password still shows in my component

The component calls `HttpClient` itself, or the service returns the raw entity. Map in the service.

### My test fails every year / every day

The mapper uses `new Date()` inside. Pass `today` as a parameter and give a fixed date in the test.

---

**Next:** the CRUD pages: [CONTROLLER.md](../../../core/controllers/CONTROLLER.md) (`/data/crud/get-all`...)
