import { Routes } from '@angular/router';

// step 8 of the learning path: /polish/...
export const routes: Routes = [
    {
        path: 'dark-mode',
        title: 'Dark mode',
        loadComponent: () =>
            import('./dark-mode/dark-mode.component').then((m) => m.DarkModeComponent),
    },
];
