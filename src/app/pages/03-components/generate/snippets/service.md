```bash command
ng g s core/services/user                 # user.ts + class User
ng g s core/services/user --type=service  # user.service.ts + class UserService
ng g s core/services/user --injectable    # the old @Injectable decorator
ng g s core/services/user --flat=false    # in its own user/ folder
```

```ts user.ts
import { Service } from '@angular/core';

@Service()
export class User {}
```

```ts user.ts (--injectable)
import { Injectable } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class User {}
```

```ts user.spec.ts
import { TestBed } from '@angular/core/testing';
import { User } from './user';

describe('User', () => {
    let service: User;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(User);
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });
});
```
