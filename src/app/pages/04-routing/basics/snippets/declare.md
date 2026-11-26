```ts app.routes.example.ts
import { Routes } from '@angular/router';
import { IndexComponent } from '@pages/@index/index.component';

// under /routing
export const routes: Routes = [
    {
        // 1. component: eager
        path: '',
        component: IndexComponent,
    },
    {
        // 2. loadComponent: lazy
        path: 'loaded',
        loadComponent: () => import('../@index/index.component').then((m) => m.IndexComponent),
    },
    {
        // 3. loadChildren: lazy routes file
        path: 'routes',
        loadChildren: () => import('../05-forms/forms.routes').then((r) => r.routes),
    },
];
```

```ts forms.routes.ts
import { Routes } from '@angular/router';

// /routing/routes/reactive-form
export const routes: Routes = [
    {
        path: 'reactive-form',
        loadComponent: () =>
            import('./reactive-form/reactive-form.component').then((m) => m.ReactiveFormComponent),
    },
];
```

```ts app.routes.ts
// plugged into the app
{
  path: 'router',
  loadChildren: () => import('./pages/04-routing/app.routes.example').then((r) => r.routes),
},
```

```ts app.config.ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
    providers: [
        provideBrowserGlobalErrorListeners(),
        // params → input()
        provideRouter(routes, withComponentInputBinding()),
    ],
};
```

```html app.html
<!-- current page here -->
<router-outlet />
```
