import { Routes } from '@angular/router';

// step 11 of the learning path: /deploy/...
export const routes: Routes = [
    {
        path: 'docker-basics',
        title: 'Docker basics',
        loadComponent: () =>
            import('./docker-basics/docker-basics.component').then((m) => m.DockerBasicsComponent),
    },
    {
        path: 'docker-angular',
        title: 'Docker · Angular',
        loadComponent: () =>
            import('./docker-angular/docker-angular.component').then(
                (m) => m.DockerAngularComponent,
            ),
    },
    {
        path: 'docker-fake-api',
        title: 'Docker · Fake API',
        loadComponent: () =>
            import('./docker-fake-api/docker-fake-api.component').then(
                (m) => m.DockerFakeApiComponent,
            ),
    },
    {
        path: 'docker-backend',
        title: 'Docker · Spring Boot + PostgreSQL',
        loadComponent: () =>
            import('./docker-backend/docker-backend.component').then(
                (m) => m.DockerBackendComponent,
            ),
    },
    {
        path: 'docker-compose',
        title: 'Docker Compose',
        loadComponent: () =>
            import('./docker-compose/docker-compose.component').then(
                (m) => m.DockerComposeComponent,
            ),
    },
];
