import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { getOneRoutes } from './get-one/get-one.routes';

// /data/crud/... (mounted in ../data.routes.ts)
export const routes: Routes = [
    {
        // protects every child
        path: '',
        canActivate: [authGuard],
        // re-run even on the same URL (toggle off)
        runGuardsAndResolvers: 'always',
        children: [
            {
                path: 'get-all',
                loadComponent: () =>
                    import('./get-all/get-all.component').then((m) => m.GetAllComponent),
            },
            {
                path: 'get-one',
                loadComponent: () =>
                    import('./get-one/get-one.component').then((m) => m.GetOneComponent),
            },
            // the id from the URL: get-one/route/:id and get-one/input/:id (GET_ONE.md)
            ...getOneRoutes,
            {
                path: 'get-me',
                loadComponent: () =>
                    import('./get-me/get-me.component').then((m) => m.GetMeComponent),
            },
            {
                path: 'update-fully',
                loadComponent: () =>
                    import('./update-fully/update-fully.component').then(
                        (m) => m.UpdateFullyComponent,
                    ),
            },
            {
                path: 'update',
                loadComponent: () =>
                    import('./update/update.component').then((m) => m.UpdateComponent),
            },
            {
                path: 'delete',
                loadComponent: () =>
                    import('./delete/delete.component').then((m) => m.DeleteComponent),
            },
        ],
    },
];
