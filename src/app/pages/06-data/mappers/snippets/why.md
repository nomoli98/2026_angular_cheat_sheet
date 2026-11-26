```ts user.entity.ts (API → app)
// EXACTLY what the API sends back
export interface UserEntity {
    id: number;
    name: string;
    email: string;
    password: string; // ⚠️
    birthdate: string;
    height: number;
    gender: GenderEnum;
    subscription: SubscriptionEnum;
    agreeToTerms: boolean;
    role: RoleEnum;
}
```

```ts register.request.ts (app → API)
// what a form SENDS
export interface RegisterRequest {
    name: string;
    email: string;
    password: string;
    birthdate: string;
    height: number;
    gender: GenderEnum;
    subscription: 'free' | 'premium';
    agreeToTerms: boolean;
}
```

```ts user.response.ts (service → components)
// what the whole app USES: no password
export interface UserResponse {
    id: number;
    name: string;
    email: string;
    birthdate: string;
    height: number;
    gender: GenderEnum;
    subscription: SubscriptionEnum;
    role: RoleEnum;
}
```

```bash the flow
form ──RegisterRequest──▶ service ──HTTP──▶ API
                                            │
component ◀──UserResponse── UserMapper ◀── UserEntity
    │
    └── UserCardMapper ──▶ UserCard (one template)
```
