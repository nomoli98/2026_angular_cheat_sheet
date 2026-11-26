# Angular CLI + project structure

> 📖 **Official docs:** [Angular CLI](https://angular.dev/tools/cli) · [ng generate](https://angular.dev/cli/generate) · [Style guide](https://angular.dev/style-guide)

Step 1 of the learning path. The `ng` command creates the project, generates files, runs the dev server, the tests and the build.

Demo page: `/setup/cli`.

---

## 1. Create and run a project

```bash
npm install -g @angular/cli   # once per computer
ng new my-app                 # asks: styles? SSR?
cd my-app
ng serve                      # http://localhost:4200, reloads on save
```

| Command                                | What it does                                                     |
| -------------------------------------- | ---------------------------------------------------------------- |
| `ng serve`                             | dev server, rebuilds on save (uses `environment.development.ts`) |
| `ng serve --open`                      | + opens the browser                                              |
| `ng add <lib>`                         | `npm install` **+ the library's setup** (config, imports...)     |
| `npm install <lib>`                    | only installs                                                    |
| `ng build`                             | production build → `dist/<project>/browser`                      |
| `ng test`                              | unit tests                                                       |
| `ng update`                            | lists the packages that can be updated                           |
| `ng update @angular/core @angular/cli` | updates Angular (one major version at a time)                    |
| `ng version`                           | Angular, Node, TypeScript versions                               |

> ⚠️ `angular.json` and `tsconfig.json` aren't watched: **restart `ng serve`** after changing them.

---

## 2. Generate files (`ng g`)

The path is relative to `src/app/`.

```bash
ng g component pages/users/user-list
ng g service core/services/user
ng g guard core/guards/auth
ng g interceptor core/interceptors/token
ng g pipe shared/pipes/truncate
ng g directive shared/directives/highlight
ng g resolver core/resolvers/user
ng g interface core/entities/user --type=entity
ng g enum core/enums/role
```

| Flag             | Effect                       |
| ---------------- | ---------------------------- |
| `--skip-tests`   | no `.spec.ts`                |
| `--inline-style` | styles inside the `.ts`      |
| `--dry-run`      | shows what **would** be made |

Defaults for every `ng g` live in `angular.json` > `schematics` (this repo: no CSS file, no spec for components).

---

## 3. Anatomy of a component

```ts
@Component({
    selector: 'app-user-card', // <app-user-card />
    imports: [RouterLink], // everything the template uses
    templateUrl: './user-card.component.html',
    styleUrl: './user-card.component.css', // only this component
})
export class UserCardComponent {
    readonly name = input.required<string>();
}
```

- **`imports`** lists every component, directive and pipe the template uses. Forgot one → `'app-x' is not a known element` or `Can't bind to 'x'`.
- Components are **standalone** (no `NgModule`) and **`OnPush`** by default in Angular 22: use signals for anything that changes.

---

## 4. Project structure

```
src/
├── index.html            the only real HTML page
├── main.ts               bootstrapApplication(App, appConfig)
├── styles.css            global CSS
├── environments/         environment.ts + environment.development.ts
└── app/
    ├── app.ts / app.html root component: navbar + <router-outlet />
    ├── app.config.ts     app-wide providers: router, HttpClient, interceptors
    ├── app.routes.ts     URL → component
    ├── core/             logic, NO components
    │   ├── services/  guards/  interceptors/
    │   ├── entities/  requests/  responses/  mapper/
    │   └── enums/  validators/
    ├── shared/           reusable components, pipes, directives
    └── pages/            one folder per page / feature (+ its routes file)
```

**Rule of thumb:** does it have HTML? → `shared/` (reused) or `pages/` (one page). No HTML? → `core/`.

### Short imports

`tsconfig.json` > `compilerOptions.paths`:

```json
"paths": {
    "@core/*": ["./src/app/core/*"],
    "@shared/*": ["./src/app/shared/*"],
    "@pages/*": ["./src/app/pages/*"],
    "@env/*": ["./src/environments/*"]
}
```

→ `import { UserService } from '@core/services/user.service';`

---

## 5. Build and deploy

```bash
ng build                      # → dist/<project>/browser
ng build --base-href /my-app/ # app served from a sub-folder
```

`dist/<project>/browser` is a static site: copy it to any web server. The server must answer **`index.html` for every unknown URL**, otherwise refreshing `/users/42` gives a 404 (the route only exists in Angular).

---

## 🐛 Troubleshooting

### `ng: command not found`

The CLI isn't installed globally. `npx ng serve` or `npm install -g @angular/cli`.

### `Port 4200 is already in use`

Another `ng serve` runs. Stop it or `ng serve --port 4300`.

### `bundle initial exceeded maximum budget`

The main bundle is bigger than `angular.json` > `budgets`. Lazy-load pages (`loadComponent` / `loadChildren`) or raise the limit.

---

**Next:** [Environments](../environments/ENVIRONMENTS.md)
