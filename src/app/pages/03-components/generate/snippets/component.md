```bash command
ng g c pages/user-list
# CREATE src/app/pages/user-list/user-list.ts
# CREATE src/app/pages/user-list/user-list.html
# CREATE src/app/pages/user-list/user-list.css
# CREATE src/app/pages/user-list/user-list.spec.ts
```

```ts user-list.ts
import { Component } from '@angular/core';

// Angular 22: OnPush is the default, so there's no changeDetection line
@Component({
    imports: [],
    selector: 'app-user-list',
    styleUrl: './user-list.css',
    templateUrl: './user-list.html',
})
export class UserList {}
```

```html user-list.html
<p>user-list works!</p>
```

```ts user-list.spec.ts
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UserList } from './user-list';

describe('UserList', () => {
    let component: UserList;
    let fixture: ComponentFixture<UserList>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [UserList],
        }).compileComponents();

        fixture = TestBed.createComponent(UserList);
        component = fixture.componentInstance;
        await fixture.whenStable();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
```
