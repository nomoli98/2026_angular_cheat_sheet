# Generate files (`ng g`)

> 📖 **Official docs:** [ng generate](https://angular.dev/cli/generate) · [Schematics config](https://angular.dev/reference/configs/workspace-config#generation-schematics)

Step 3 of the learning path. `ng generate` (`ng g`) writes the boilerplate for a component, service, guard… in the right folder, with the project's naming. Every option below was checked against **Angular CLI 22.3**.

Demo page: `/components/generate`.

> ⚠️ The outputs shown are the **CLI defaults**. This repo overrides some of them in `angular.json` (see [section 5](#5-change-the-defaults-angularjson)).

---

## 1. Syntax

```bash
ng generate <schematic> <path/name> [options]
ng g c pages/user-list          # path relative to src/app/
```

| Alias | Schematic   | Alias | Schematic |
| ----- | ----------- | ----- | --------- |
| `c`   | component   | `r`   | resolver  |
| `s`   | service     | `i`   | interface |
| `g`   | guard       | `e`   | enum      |
| `p`   | pipe        | `cl`  | class     |
| `d`   | directive   | `m`   | module    |
| `app` | application | `lib` | library   |

Options that work with every schematic:

| Option                | Effect                                    |
| --------------------- | ----------------------------------------- |
| `-d`, `--dry-run`     | list the files, write nothing             |
| `--force`             | overwrite existing files                  |
| `--defaults`          | no prompt for options that have a default |
| `--interactive=false` | no prompts at all                         |
| `--project=<name>`    | pick the app in a multi-project workspace |
| `--help`              | every option of that schematic            |

---

## 2. `ng g component`

```bash
ng g c pages/user-list
# user-list.ts · user-list.html · user-list.css · user-list.spec.ts
```

```ts
@Component({
    imports: [],
    selector: 'app-user-list',
    styleUrl: './user-list.css',
    templateUrl: './user-list.html',
})
export class UserList {} // Angular 22: no "Component" suffix, OnPush by default
```

| Option                       | Default    | Effect                                                        |
| ---------------------------- | ---------- | ------------------------------------------------------------- |
| `-t`, `--inline-template`    | `false`    | HTML inside the `.ts`                                         |
| `-s`, `--inline-style`       | `false`    | CSS inside the `.ts`                                          |
| `--style`                    | `css`      | `css` · `scss` · `sass` · `less` · `none`                     |
| `--skip-tests`               | `false`    | no `.spec.ts`                                                 |
| `--flat`                     | `false`    | no folder for the component                                   |
| `-b`, `--display-block`      | `false`    | adds `:host { display: block; }`                              |
| `--ng-html`                  | `false`    | template named `.ng.html`                                     |
| `--type`                     | -          | `--type=component` → `home.component.ts` + `HomeComponent`    |
| `--add-type-to-class-name`   | `true`     | `false` → type only in the file name                          |
| `-p`, `--prefix`             | `app`      | selector prefix: `app-home`                                   |
| `--selector`                 | -          | the whole selector (wins over `-p`)                           |
| `--skip-selector`            | `false`    | no selector (page only used by the router)                    |
| `--export-default`           | `false`    | `export default class` → `loadComponent: () => import('./x')` |
| `-c`, `--change-detection`   | `OnPush`   | `OnPush` · `Eager`                                            |
| `-v`, `--view-encapsulation` | `Emulated` | `Emulated` · `None` · `ShadowDom`                             |
| `--standalone`               | `true`     | `false` → `standalone: false` (NgModule projects)             |
| `-m`, `--module`             | -          | NgModule to declare it in                                     |
| `--export`                   | `false`    | add it to the NgModule's `exports`                            |
| `--skip-import`              | `false`    | don't touch any NgModule                                      |

---

## 3. Other schematics

| Command                                    | File(s) created                   | Specific options                                                                      |
| ------------------------------------------ | --------------------------------- | ------------------------------------------------------------------------------------- |
| `ng g s core/services/user`                | `user.ts` (`@Service()`) + spec   | `--injectable` (old `@Injectable`), `--type`, `--flat` (default `true`)               |
| `ng g guard core/guards/auth`              | `auth-guard.ts` (`CanActivateFn`) | `--implements CanActivate\|CanActivateChild\|CanDeactivate\|CanMatch`, `--functional` |
| `ng g interceptor core/interceptors/token` | `token-interceptor.ts`            | `--functional`, `--type-separator`                                                    |
| `ng g r core/resolvers/user`               | `user-resolver.ts` (`ResolveFn`)  | `--functional`, `--type-separator`                                                    |
| `ng g p shared/pipes/truncate`             | `truncate-pipe.ts`                | `--type-separator`, NgModule options                                                  |
| `ng g d shared/directives/highlight`       | `highlight.ts` (`[appHighlight]`) | `-p`, `--selector`, `--type`, NgModule options                                        |
| `ng g i core/entities/user entity`         | `user.entity.ts`                  | 2nd argument = type, `--prefix`                                                       |
| `ng g e core/enums/role`                   | `role.ts`                         | `--type`                                                                              |
| `ng g cl core/models/money`                | `money.ts` + spec                 | `--type`, `--skip-tests`                                                              |

- `--type-separator`: `-` (default, `auth-guard.ts`) or `.` (`auth.guard.ts`).
- `--functional=false` gives the old class-based guard / interceptor / resolver.
- `--skip-tests` and `--flat` work on all of them except interface and enum.

---

## 4. Project + workspace schematics

| Command                                   | What it does                                                     |
| ----------------------------------------- | ---------------------------------------------------------------- |
| `ng g environments`                       | `src/environments/` + `fileReplacements` (see `ENVIRONMENTS.md`) |
| `ng g config vitest\|karma\|browserslist` | writes a config file the CLI otherwise hides                     |
| `ng g ai-config`                          | `AGENTS.md` / `CLAUDE.md` + Angular MCP server config            |
| `ng g web-worker workers/heavy`           | `heavy.worker.ts` + `tsconfig.worker.json`                       |
| `ng g service-worker`                     | offline cache (`ngsw-config.json`)                               |
| `ng g app-shell`                          | static shell rendered at build time                              |
| `ng g application admin`                  | 2nd app in `projects/admin`                                      |
| `ng g library ui-kit`                     | library in `projects/ui-kit`                                     |
| `ng g entry-point forms --project=ui-kit` | secondary entry point of a library                               |
| `ng g module shared/legacy`               | an NgModule (old projects only)                                  |

---

## 5. Change the defaults (`angular.json`)

Key = `@schematics/angular:<schematic>`, value = the options in camelCase. A flag typed on the command line still wins.

```json
"schematics": {
    "@schematics/angular:component": { "style": "none", "skipTests": true, "type": "component" },
    "@schematics/angular:service": { "type": "service" },
    "@schematics/angular:guard": { "typeSeparator": "." }
}
```

This repo's config → `ng g c pages/user-list` creates `user-list.component.ts` + `.html` only, and guards are named `auth.guard.ts`.
