import { Component, inject } from '@angular/core';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { CartService } from './demo/cart.service';
import { ShopComponent } from './demo/shop.component';
import { LocalCounterComponent } from './demo/local-counter.component';
import service from './snippets/service.md';
import inject_ from './snippets/inject.md';
import scope from './snippets/scope.md';

@Component({
    imports: [CodeSnippetComponent, ShopComponent, LocalCounterComponent],
    selector: 'app-services',
    templateUrl: './services.component.html',
})
export class ServicesComponent {
    // page snippets
    protected readonly snippets = { service, inject: inject_, scope };

    protected readonly cart = inject(CartService);
}
