import { Routes } from '@angular/router';

// step 3 of the learning path: /components/...
export const routes: Routes = [
    {
        path: 'generate',
        title: 'Generate files (ng g)',
        loadComponent: () =>
            import('./generate/generate.component').then((m) => m.GenerateComponent),
    },
    {
        path: 'signals',
        title: 'Signals',
        loadComponent: () => import('./signals/signals.component').then((m) => m.SignalsComponent),
    },
    {
        path: 'input',
        title: 'Input',
        loadComponent: () => import('./input/input.component').then((m) => m.InputComponent),
    },
    {
        path: 'output',
        title: 'Output',
        loadComponent: () => import('./output/output.component').then((m) => m.OutputComponent),
    },
    {
        path: 'content-projection',
        title: 'Content projection',
        loadComponent: () =>
            import('./content-projection/content-projection.component').then(
                (m) => m.ContentProjectionComponent,
            ),
    },
    {
        path: 'lifecycle',
        title: 'Lifecycle + viewChild',
        loadComponent: () =>
            import('./lifecycle/lifecycle.component').then((m) => m.LifecycleComponent),
    },
    {
        path: 'directives',
        title: 'Custom directives',
        loadComponent: () =>
            import('./directives/directives.component').then((m) => m.DirectivesComponent),
    },
];
