import { Routes } from '@angular/router';

// step 10 of the learning path
export const routes: Routes = [
    {
        path: 'errors',
        title: 'Common errors',
        loadComponent: () => import('./errors/errors.component').then((m) => m.ErrorsComponent),
    },
];
