```ts user.mapper.spec.ts
import { UserMapper } from './user.mapper';
import { UserCardMapper } from './user-card.mapper';

describe('UserMapper', () => {
    it('never copies the password', () => {
        const response = UserMapper(ENTITY);
        expect('password' in response).toBe(false);
    });
});

describe('UserCardMapper', () => {
    const user = UserMapper(ENTITY);

    it('computes initials, height and role', () => {
        const card = UserCardMapper(user, new Date('2026-01-01'));
        expect(card.initials).toBe('BM');
        expect(card.height).toBe('1.95 m');
        expect(card.isAdmin).toBe(true);
    });

    it('counts the age from the birthday', () => {
        // fixed "today" → the test never breaks next year
        expect(UserCardMapper(user, new Date(2026, 8, 21)).age).toBe(25);
        expect(UserCardMapper(user, new Date(2026, 8, 22)).age).toBe(26);
    });
});
```

```bash run
ng test --include src/app/core/mapper
```
