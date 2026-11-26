```bash folders
src/
├── index.html              the only real HTML page: <app-root> goes here
├── main.ts                 starts the app: bootstrapApplication(App, appConfig)
├── styles.css              global CSS (every component sees it)
├── environments/           environment.ts (prod) + environment.development.ts (ng serve)
└── app/
    ├── app.ts / app.html   the root component: navbar + <router-outlet />
    ├── app.config.ts       providers for the whole app: router, HttpClient, interceptors
    ├── app.routes.ts       URL → component
    │
    ├── core/               app-wide logic, NO components
    │   ├── services/       talk to the API (HttpClient)
    │   ├── guards/         who can open which route
    │   ├── interceptors/   change every HTTP request (add the token...)
    │   ├── entities/       the API's shape (what the database stores)
    │   ├── requests/       what you SEND (forms → API)
    │   ├── responses/      what the components USE
    │   ├── mapper/         entity → response
    │   ├── enums/          fixed lists of values (roles, genders...)
    │   └── validators/     custom form validators
    │
    ├── shared/             reusable components / pipes / directives (buttons, toggles...)
    │
    └── pages/              one folder per page (or feature), each with its own routes file
        └── users/
            ├── users.routes.ts
            ├── user-list/  user-list.component.ts + .html
            └── user-edit/
```

```json tsconfig.json (short imports)
// import { UserService } from '@core/services/user.service';
// instead of '../../../core/services/user.service'
"compilerOptions": {
    "paths": {
        "@core/*": ["./src/app/core/*"],
        "@shared/*": ["./src/app/shared/*"],
        "@pages/*": ["./src/app/pages/*"],
        "@env/*": ["./src/environments/*"]
    }
}
```
