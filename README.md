# Angular 22 cheat sheet

> 📖 **Official docs:** [Angular documentation](https://angular.dev/overview)

Everything you need to build a basic Angular 22 application, **in the order you need it**, for when you forget.

Each step is a numbered folder in `src/app/pages/` with **working demo pages** and **`.md` guides** that explain them. The home page (`/`) shows the same path: one tab per step, a search box, and a **← previous · next →** bar at the bottom of every page.

## The learning path

Each step gives you what the next one needs:

```
1 Setup ─▶ 2 Templates ─▶ 3 Components ─▶ 4 Routing ─▶ 5 Forms
  create     show data      split the page   several pages  user input
  the app    on screen      into pieces                       │
                                                              ▼
10 Troubleshooting ◀─ 9 Tests ◀─ 8 Polish ◀─ 7 Auth & security ◀─ 6 Data
   when it breaks       prove it   look good    who can do what       save it (API)
      │
      ▼
11 Deploy
   Docker: run it anywhere
```

| Step                    | What you learn                                                                                                                          | Guides                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Demo pages                                                                                                                                                                                                   |
| ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1. Setup**            | Create the project, the commands, the folders, the tools                                                                                | [CLI.md](src/app/pages/01-setup/cli/CLI.md) · [ENVIRONMENTS.md](src/app/pages/01-setup/environments/ENVIRONMENTS.md) · [PRETTIER.md](src/app/pages/01-setup/prettier/PRETTIER.md) · [BOOTSTRAP.md](src/app/pages/01-setup/bootstrap/BOOTSTRAP.md)                                                                                                                                                                                                                                                                           | `/setup/cli`, `/setup/environments`, `/setup/prettier`, `/setup/bootstrap`                                                                                                                                   |
| **2. Templates**        | `{{ }}`, `[prop]`, `(event)`, `[( )]`, `@if`, `@for`, `@switch`, `@let`, `@defer`, pipes                                                | [TEMPLATE.md](src/app/pages/02-template/TEMPLATE.md) · [BINDING.md](src/app/pages/02-template/binding/BINDING.md) · [SYNTAX.md](src/app/pages/02-template/syntax/SYNTAX.md) · [PIPES.md](src/app/pages/02-template/syntax/pipes/PIPES.md)                                                                                                                                                                                                                                                                                   | `/template/static-binding`, `/template/responsive-binding`, `/template/event-binding`, `/template/two-way-binding`, `/template/condition`, `/template/loop`, `/template/pipes`                               |
| **3. Components**       | Signals, `input()`, `output()`, `model()`, `ng-content`, lifecycle, `viewChild`, directives                                             | [SIGNALS.md](src/app/pages/03-components/signals/SIGNALS.md) · [INPUT.md](src/app/pages/03-components/input/INPUT.md) · [OUTPUT.md](src/app/pages/03-components/output/OUTPUT.md) · [CONTENT_PROJECTION.md](src/app/pages/03-components/content-projection/CONTENT_PROJECTION.md) · [LIFECYCLE.md](src/app/pages/03-components/lifecycle/LIFECYCLE.md) · [DIRECTIVES.md](src/app/pages/03-components/directives/DIRECTIVES.md)                                                                                              | `/components/signals`, `/components/input`, `/components/output`, `/components/content-projection`, `/components/lifecycle`, `/components/directives`                                                        |
| **4. Routing**          | Routes, links, params, redirects, 404, nested and named outlets, `ActivatedRoute`                                                       | [ROUTING.md](src/app/pages/04-routing/ROUTING.md) · [SUB-ROUTING.md](src/app/pages/04-routing/SUB-ROUTING.md) · [ACTIVATED_ROUTE.md](src/app/pages/04-routing/activated-route/ACTIVATED_ROUTE.md)                                                                                                                                                                                                                                                                                                                           | `/routing/basics`, `/routing/sub-outlet`, `/routing/activated-route`                                                                                                                                         |
| **5. Forms**            | Template-driven, reactive and signal forms + built-in, custom, cross-field and async validators                                         | [FORM.md](src/app/pages/05-forms/FORM.md) · [TEMPLATE_FORM.md](src/app/pages/05-forms/template-form/TEMPLATE_FORM.md) · [REACTIVE_FORM.md](src/app/pages/05-forms/reactive-form/REACTIVE_FORM.md) · [SIGNAL_FORM.md](src/app/pages/05-forms/signal-form/SIGNAL_FORM.md) · [validators: template](src/app/pages/05-forms/template-validators/TEMPLATE_VALIDATORS.md), [reactive](src/app/pages/05-forms/reactive-validators/REACTIVE_VALIDATORS.md), [signal](src/app/pages/05-forms/signal-validators/SIGNAL_VALIDATORS.md) | `/forms/template-form`, `/forms/reactive-form`, `/forms/signal-form`, `/forms/*-validators`                                                                                                                  |
| **6. Data**             | Services + DI, the fake API, `HttpClient`, RxJS, `httpResource`, mappers, controllers, CRUD                                             | [SERVICES.md](src/app/pages/06-data/services/SERVICES.md) · [FAKE-API.md](fake-api/FAKE-API.md) · [HTTP.md](src/app/pages/06-data/http/HTTP.md) · [MAPPERS.md](src/app/pages/06-data/mappers/MAPPERS.md) · [CONTROLLER.md](src/app/core/controllers/CONTROLLER.md) · [GET_ONE.md](src/app/pages/06-data/crud/get-one/GET_ONE.md)                                                                                                                                                                                            | `/data/services`, `/data/fake-api`, `/data/http`, `/data/mappers`, `/data/crud/get-all`, `/data/crud/get-one`, `/data/crud/get-me`, `/data/crud/update-fully`, `/data/crud/update`, `/data/crud/delete`      |
| **7. Auth & security**  | Login, guards, roles, `canMatch` / `canDeactivate` / resolvers, XSS, bcrypt, JWT + interceptor, Keycloak (optional add-on)              | [AUTH_SERVICE.md](src/app/pages/07-security/auth-service/AUTH_SERVICE.md) · [AUTHORIZATION.md](src/app/pages/07-security/authorization/AUTHORIZATION.md) · [ROUTE_SECURITY.md](src/app/pages/07-security/route-security/ROUTE_SECURITY.md) · [XSS.md](src/app/pages/07-security/xss/XSS.md) · [BCRYPT.md](src/app/pages/07-security/bcrypt/BCRYPT.md) · [TOKEN.md](src/app/pages/07-security/token/TOKEN.md) · [KEYCLOAK.md](src/app/pages/07-security/keycloak/KEYCLOAK.md) (optional)                                     | `/security/auth-service`, `/security/register`, `/security/login`, `/security/authorization`, `/security/route-security`, `/security/xss`, `/security/bcrypt/*`, `/security/token/*`, `/security/keycloak/*` |
| **8. Polish**           | Dark mode: a theme service + toggle                                                                                                     | [THEME.md](src/app/pages/08-polish/dark-mode/THEME.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | `/polish/dark-mode`                                                                                                                                                                                          |
| **9. Tests**            | Unit tests (Vitest) and end-to-end tests (Playwright)                                                                                   | [TESTS.md](src/app/pages/09-tests/TESTS.md) · [UNIT_TEST.md](src/app/pages/09-tests/unit-test/UNIT_TEST.md) · [E2E_TEST.md](src/app/pages/09-tests/e2e-test/E2E_TEST.md)                                                                                                                                                                                                                                                                                                                                                    | `/tests/unit-test`, `/tests/e2e-test`                                                                                                                                                                        |
| **10. Troubleshooting** | The errors everybody hits, what they mean, the fix (searchable)                                                                         | [ERRORS.md](src/app/pages/10-help/errors/ERRORS.md)                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | `/help/errors`                                                                                                                                                                                               |
| **11. Deploy**          | Docker: images, containers, multi-stage builds, Angular on nginx, the fake API, Spring Boot (Maven) + PostgreSQL, Compose + nginx proxy | [DOCKER_BASICS.md](src/app/pages/11-deploy/docker-basics/DOCKER_BASICS.md) · [DOCKER_ANGULAR.md](src/app/pages/11-deploy/docker-angular/DOCKER_ANGULAR.md) · [DOCKER_FAKE_API.md](src/app/pages/11-deploy/docker-fake-api/DOCKER_FAKE_API.md) · [DOCKER_BACKEND.md](src/app/pages/11-deploy/docker-backend/DOCKER_BACKEND.md) · [DOCKER_COMPOSE.md](src/app/pages/11-deploy/docker-compose/DOCKER_COMPOSE.md)                                                                                                               | `/deploy/docker-basics`, `/deploy/docker-angular`, `/deploy/docker-fake-api`, `/deploy/docker-backend`, `/deploy/docker-compose`                                                                             |

The `/data/crud/*` pages need you to be logged in: use the **Logged in** switch in the navbar (Bob = admin, or turn **Admin** off for Alice = user).

## Run it

```bash
npm install
npm run dev
```

Then open `http://localhost:4200/`.

`npm run dev` starts the fake API (`http://localhost:3000`), the auth server for the token pages (`http://localhost:3001`) **and** `ng serve` in one terminal. The first time, it installs `json-server@0.17.4` and `concurrently` if they're missing. **Ctrl+C** stops everything. Details: [FAKE-API.md](fake-api/FAKE-API.md).

Before starting, it also formats the whole repo with Prettier (4 spaces, single quotes). Details: [PRETTIER.md](src/app/pages/01-setup/prettier/PRETTIER.md).

Pages that don't call an API also work with plain `ng serve`.

The **Keycloak** pages (`/security/keycloak/*`) are an optional add-on: they need Docker (`npm run keycloak`, or `npm run dev:keycloak` for everything at once). Details: [KEYCLOAK.md](src/app/pages/07-security/keycloak/KEYCLOAK.md).

## How the project is organised

```
src/app/
├── app.routes.ts            one lazy-loaded entry per step (/setup, /template, /components...)
├── app.config.ts            router, HttpClient + interceptor, app initializer
├── pages/                   ONE FOLDER PER STEP, in learning order
│   ├── @index/              home page: one tab per step + search
│   │   └── learning-path.ts     ← THE list of steps and pages (index + ← previous · next →)
│   ├── 01-setup/            setup.routes.ts + cli/ environments/ prettier/ bootstrap/
│   ├── 02-template/         template.routes.ts + binding/ + syntax/ (condition, loops, pipes)
│   ├── 03-components/       components.routes.ts + signals/ input/ output/ content-projection/ lifecycle/ directives/
│   ├── 04-routing/          app.routes.example.ts (itself a lesson) + basics/ sub-outlet/ activated-route/ not-found/
│   ├── 05-forms/            forms.routes.ts + one folder per kind of form and of validators
│   ├── 06-data/             data.routes.ts + services/ fake-api/ http/ mappers/ + crud/ (crud.routes.ts, protected by authGuard)
│   ├── 07-security/         security.routes.ts + auth-service/ register/ login/ authorization/ route-security/ xss/ bcrypt/ token/
│   ├── 08-polish/           polish.routes.ts + dark-mode/
│   ├── 09-tests/            tests.routes.ts + unit-test/ e2e-test/
│   ├── 10-help/             help.routes.ts + errors/
│   └── 11-deploy/           deploy.routes.ts + docker-basics/ docker-angular/ docker-fake-api/ docker-backend/ docker-compose/
├── shared/                  reusable UI: code-snippet/, step-nav/, auth-toggle/, theme-toggle/, pipes/, directives/
└── core/                    logic, no pages
    ├── entities/            what the API stores, password included (UserEntity)
    ├── requests/            what we SEND (RegisterRequest, LoginRequest)
    ├── responses/           what services give BACK to the app, no password (UserResponse)
    ├── mapper/              entity → response, response → view model (MAPPERS.md)
    ├── enums/               gender, subscription, role
    ├── services/            HTTP calls, return Observables (SERVICES.md, HTTP.md)
    ├── controllers/         check the permission, then call the service (CONTROLLER.md)
    ├── guards/              auth, admin, role, admin-match (canMatch), unsaved-changes (canDeactivate)
    ├── resolvers/           user.resolver.ts (ROUTE_SECURITY.md)
    ├── interceptors/        token.interceptor.ts: adds the JWT to the auth-server requests
    ├── providers/           keycloak.providers.ts: provideLazyKeycloak() for the optional Keycloak pages
    └── validators/          custom form validators: reactive-form/, template-form/, signal-form/
```

Outside `src/`:

```
e2e/                         Playwright tests (+ playwright.config.ts at the root)
fake-api/                    db.seed.json (the original people), db.json (live data), auth-server.js, keycloak-server.mjs, FAKE-API.md
keycloak/                    docker-compose.yml + realm-export.json for the optional Keycloak pages (KEYCLOAK.md)
scripts/ensure-fake-api.js   run by npm run dev: installs json-server + concurrently if missing
```

### Path aliases

`tsconfig.json` defines short import paths, so you don't count `../../../`:

| Alias       | Points to            |
| ----------- | -------------------- |
| `@core/*`   | `src/app/core/*`     |
| `@shared/*` | `src/app/shared/*`   |
| `@pages/*`  | `src/app/pages/*`    |
| `@env/*`    | `src/environments/*` |
| `@app/*`    | `src/app/*`          |

Use the aliases in new code. Keep `./` for files in the same folder (child components, `snippets/*.md`).

## Adding a page

1. Pick the step it belongs to, e.g. `src/app/pages/03-components/`.
2. Generate it: `ng g component pages/03-components/my-topic` (+ a `snippets/` folder and a `MY_TOPIC.md` guide next to it).
3. Add it to the step's routes file (`components.routes.ts`) with `loadComponent`.
4. Add it to **`pages/@index/learning-path.ts`**: it then shows on the home page, in the search, and in the ← previous · next → bar.
5. Add the guide to the table above.

A whole new step? Create `pages/NN-name/name.routes.ts`, add it to `app.routes.ts` with `loadChildren`, and add a step to `learning-path.ts`.

## Adding a code snippet to a page

Each section of a demo page shows its code in a box with tabs and a **Copy** button.
The demo snippets have **no Bootstrap classes**, so you can copy them as-is into another project. The form snippets are the exception: they show the full form as it runs (see [BOOTSTRAP.md](src/app/pages/01-setup/bootstrap/BOOTSTRAP.md)).

**1. Write the snippet** in `<page>/snippets/<name>.md`. Each code block becomes a tab, the text after the language is the tab name:

````md
```html condition.component.html
@if (isOpen()) {
<p>Open</p>
}
```

```ts condition.component.ts
isOpen = signal(false);
```
````

Languages: `html`, `ts`, `js`, `css`, `json`, `bash`. In the snippets, write imports with the aliases and leave out the snippet plumbing.

**2. Import it in the component** (`.md` files are imported as strings, see `"loader"` in `angular.json`):

```ts
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import ifElse from './snippets/if-else.md';

@Component({
    imports: [CodeSnippetComponent],
    ...
})
export class ConditionComponent {
    protected readonly snippets = { ifElse };
}
```

**3. Show it** at the bottom of the section:

```html
<section class="card card-body mb-3">
    <h3>&#64;if</h3>
    ...demo...
    <app-code-snippet [code]="snippets.ifElse" />
</section>
```

> The snippet is a copy, not the real code. If you change the demo, update its snippet too.

> Need to show `{{ }}` as text in a template? `<code ngNonBindable>{{ value }}</code>`. HTML entities (`&#123;&#123;`) are still interpolated.

## Other commands

| Command                 | What it does                                                          |
| ----------------------- | --------------------------------------------------------------------- |
| `npm run dev`           | Fake API + auth server + `ng serve` together                          |
| `npm run api`           | Fake API only (`http://localhost:3000`)                               |
| `npm run api:slow`      | Fake API only, each answer waits 1 s (to test loading states)         |
| `npm run api:reset`     | Puts the original people back in `fake-api/db.json`                   |
| `npm run keycloak`      | Keycloak in Docker (`http://localhost:8080`, admin / admin), optional |
| `npm run keycloak:down` | Stops and removes the Keycloak container                              |
| `npm run api:keycloak`  | The Keycloak-protected API (`http://localhost:3002`, jose)            |
| `npm run dev:keycloak`  | Everything of `npm run dev` + Keycloak + the Keycloak API             |
| `ng build`              | Build into `dist/`                                                    |
| `ng test`               | Run the unit tests (Vitest)                                           |
| `npm run e2e`           | Run the e2e tests (Playwright). First time: `npx playwright install`  |
| `ng generate --help`    | List everything the CLI can generate                                  |
