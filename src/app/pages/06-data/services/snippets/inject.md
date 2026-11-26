```ts shop.component.ts
import { Component, inject } from '@angular/core';
import { CartService } from '@core/services/cart.service';

@Component({
    selector: 'app-shop',
    template: `
        <button (click)="cart.add('🍎')">+ 🍎</button>
        <p>{{ cart.count() }} item(s)</p>
    `,
})
export class ShopComponent {
    // protected: usable in the template. private: only in the class
    protected readonly cart = inject(CartService);
}
```

```ts a service that uses another service
@Service()
export class UserService {
    private readonly _http = inject(HttpClient); // Angular's services too
    private readonly _auth = inject(AuthService);
}
```

```ts ❌ not in a method
onClick() {
    const cart = inject(CartService); // ❌ NG0203: not in an injection context
}
```
