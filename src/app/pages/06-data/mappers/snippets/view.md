```ts user-card.mapper.ts
export interface UserCard {
    id: number;
    name: string;
    initials: string; // 'Bob Martin' → 'BM'
    age: number;
    isAdult: boolean;
    height: string; // 195 → '1.95 m'
    isAdmin: boolean;
}

// `today` is a parameter → the function stays pure and testable
export function UserCardMapper(user: UserResponse, today: Date = new Date()): UserCard {
    const age = ageOn(user.birthdate, today);
    return {
        id: user.id,
        name: user.name,
        initials: user.name
            .split(' ')
            .map((p) => p[0].toUpperCase())
            .slice(0, 2)
            .join(''),
        age,
        isAdult: age >= 18,
        height: `${(user.height / 100).toFixed(2)} m`,
        isAdmin: user.role === RoleEnum.ADMIN,
    };
}
```

```ts user-card.component.ts
readonly user = input.required<UserResponse>();
protected readonly card = computed(() => UserCardMapper(this.user()));
```

```html user-card.component.html
<!-- nothing to compute in the template -->
<span class="avatar">{{ card().initials }}</span>
{{ card().name }} · {{ card().age }} years · {{ card().height }} @if (card().isAdmin) {
<span class="badge">admin</span>
}
```
