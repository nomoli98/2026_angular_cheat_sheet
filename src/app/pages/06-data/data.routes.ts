import { Routes } from '@angular/router';

// step 6 of the learning path: /data/...
export const routes: Routes = [
    {
        path: 'services',
        title: 'Services + DI',
        loadComponent: () =>
            import('./services/services.component').then((m) => m.ServicesComponent),
    },
    {
        path: 'fake-api',
        title: 'Fake API',
        loadComponent: () =>
            import('./fake-api/fake-api.component').then((m) => m.FakeApiComponent),
    },
    {
        path: 'http',
        title: 'HTTP + RxJS',
        loadComponent: () => import('./http/http.component').then((m) => m.HttpComponent),
    },
    {
        path: 'mappers',
        title: 'Mappers',
        loadComponent: () => import('./mappers/mappers.component').then((m) => m.MappersComponent),
    },
    {
        // get all / one / me, update, delete: logged in only (authGuard inside)
        path: 'crud',
        loadChildren: () => import('./crud/crud.routes').then((r) => r.routes),
    },
];
