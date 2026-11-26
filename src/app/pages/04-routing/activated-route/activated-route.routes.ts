import { Routes } from '@angular/router';

// mounted at 'activated-route' in ../app.routes.example.ts
// → /routing/activated-route/1?tab=reviews&page=2
export const routes: Routes = [
    { path: '', redirectTo: '1', pathMatch: 'full' },
    {
        path: ':id',
        title: 'ActivatedRoute demo', // browser tab title
        data: { heading: 'ActivatedRoute: live panel', showBack: true }, // static data → input() too
        loadComponent: () =>
            import('./activated-route.component').then((m) => m.ActivatedRouteComponent),
    },
];
