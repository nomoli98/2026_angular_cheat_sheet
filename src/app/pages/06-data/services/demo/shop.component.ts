import { Component, inject, input } from '@angular/core';
import { CartService } from './cart.service';

// adds to the SHARED cart
@Component({
    selector: 'app-shop',
    template: `
        <p class="fw-semibold mb-2">{{ name() }}</p>
        <div class="d-flex flex-wrap gap-2">
            @for (fruit of fruits; track fruit) {
                <button
                    type="button"
                    class="btn btn-sm btn-outline-primary"
                    (click)="cart.add(fruit)"
                >
                    + {{ fruit }}
                </button>
            }
        </div>
    `,
})
export class ShopComponent {
    readonly name = input.required<string>();
    protected readonly cart = inject(CartService); // same instance everywhere
    protected readonly fruits = ['🍎', '🍌', '🍒'];
}
