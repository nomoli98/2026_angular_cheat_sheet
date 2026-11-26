```ts user-card.component.ts
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-user-card', // the HTML tag: <app-user-card />
    imports: [RouterLink], // EVERYTHING the template uses: components, directives, pipes
    templateUrl: './user-card.component.html',
    styleUrl: './user-card.component.css', // only for this component
})
export class UserCardComponent {
    readonly name = input.required<string>();
}
```

```html user-card.component.html
<div class="card card-body">
    <h3>{{ name() }}</h3>
    <a routerLink="/users">All users</a>
</div>
```

```html parent.component.html
<!-- the parent must add UserCardComponent to its own imports -->
<app-user-card name="Bob" />
```
