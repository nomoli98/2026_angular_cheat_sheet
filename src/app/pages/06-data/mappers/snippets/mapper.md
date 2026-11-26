```ts user.mapper.ts
import { UserEntity } from '@core/entities/user.entity';
import { UserResponse } from '@core/responses/user.response';

// entity → response: field by field, NEVER { ...user } (that would copy the password)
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

```ts common conversions
// an API you don't control: snake_case, strings, nulls...
interface ProductEntity {
    product_id: string;
    product_name: string | null;
    price_cents: number;
    created_at: string; // '2026-11-26T10:00:00Z'
    tags: string | null; // 'a,b,c'
}

export function ProductMapper(p: ProductEntity): Product {
    return {
        id: Number(p.product_id), // string → number
        name: p.product_name ?? 'Unnamed', // null → default
        price: p.price_cents / 100, // cents → euros
        createdAt: new Date(p.created_at), // string → Date
        tags: p.tags ? p.tags.split(',') : [], // 'a,b' → ['a', 'b']
    };
}
```
