import { Routes } from '@angular/router';
import { IndexComponent } from '@pages/@index/index.component';

// One lazy-loaded entry per step of the learning path (pages/@index/learning-path.ts).
// Each step folder (pages/01-setup, pages/02-template...) has its own routes file.
export const routes: Routes = [
    {
        path: '',
        component: IndexComponent,
    },
    {
        // 1. CLI, environments, Prettier, Bootstrap
        path: 'setup',
        loadChildren: () => import('./pages/01-setup/setup.routes').then((r) => r.routes),
    },
    {
        // 2. binding, @if / @for, pipes
        path: 'template',
        loadChildren: () => import('./pages/02-template/template.routes').then((r) => r.routes),
    },
    {
        // 3. signals, input / output, ng-content, lifecycle, directives
        path: 'components',
        loadChildren: () => import('./pages/03-components/components.routes').then((r) => r.routes),
    },
    {
        // 4. the routing demos (app.routes.example.ts is itself a lesson)
        path: 'routing',
        loadChildren: () => import('./pages/04-routing/app.routes.example').then((r) => r.routes),
    },
    {
        // 5. template / reactive / signal forms + validators
        path: 'forms',
        loadChildren: () => import('./pages/05-forms/forms.routes').then((r) => r.routes),
    },
    {
        // 6. services, fake API, HTTP, mappers, CRUD
        path: 'data',
        loadChildren: () => import('./pages/06-data/data.routes').then((r) => r.routes),
    },
    {
        // 7. auth, authorization, route guards, XSS, bcrypt, JWT
        path: 'security',
        loadChildren: () => import('./pages/07-security/security.routes').then((r) => r.routes),
    },
    {
        // 8. dark mode
        path: 'polish',
        loadChildren: () => import('./pages/08-polish/polish.routes').then((r) => r.routes),
    },
    {
        // 9. unit + e2e tests
        path: 'tests',
        loadChildren: () => import('./pages/09-tests/tests.routes').then((r) => r.routes),
    },
    {
        // 10. common errors
        path: 'help',
        loadChildren: () => import('./pages/10-help/help.routes').then((r) => r.routes),
    },
    {
        // 11. Docker: Angular, fake API, Spring Boot + PostgreSQL, Compose
        path: 'deploy',
        loadChildren: () => import('./pages/11-deploy/deploy.routes').then((r) => r.routes),
    },
    {
        // 404: ALWAYS LAST
        path: '**',
        loadComponent: () =>
            import('./pages/04-routing/not-found/not-found.component').then(
                (m) => m.NotFoundComponent,
            ),
    },
];
