import { Routes } from '@angular/router';

// Spread into the guarded `children` of pages/06-data/crud/crud.routes.ts:
//   children: [ { path: 'get-all', ... }, ...getOneRoutes ]
// → /data/crud/get-one/route/1 and /data/crud/get-one/input/1
export const getOneRoutes: Routes = [
    { path: 'get-one/route', redirectTo: 'get-one/route/1', pathMatch: 'full' },
    { path: 'get-one/input', redirectTo: 'get-one/input/1', pathMatch: 'full' },
    {
        path: 'get-one/route/:id', // option B
        loadComponent: () =>
            import('./get-one-route/get-one-route.component').then((m) => m.GetOneRouteComponent),
    },
    {
        path: 'get-one/input/:id', // option C (needs withComponentInputBinding)
        loadComponent: () =>
            import('./get-one-input/get-one-input.component').then((m) => m.GetOneInputComponent),
    },
];
