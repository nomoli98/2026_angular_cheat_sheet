import { Routes } from '@angular/router';

// step 1 of the learning path: /setup/...
export const routes: Routes = [
    {
        path: 'cli',
        title: 'Angular CLI',
        loadComponent: () => import('./cli/cli.component').then((m) => m.CliComponent),
    },
    {
        path: 'environments',
        title: 'Environments',
        loadComponent: () =>
            import('./environments/environments.component').then((m) => m.EnvironmentsComponent),
    },
    {
        path: 'prettier',
        title: 'Prettier',
        loadComponent: () =>
            import('./prettier/prettier.component').then((m) => m.PrettierComponent),
    },
    {
        path: 'bootstrap',
        title: 'Bootstrap',
        loadComponent: () =>
            import('./bootstrap/bootstrap.component').then((m) => m.BootstrapComponent),
    },
];
