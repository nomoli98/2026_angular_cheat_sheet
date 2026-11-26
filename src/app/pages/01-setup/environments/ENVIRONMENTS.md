# Environments

> 📖 **Official docs:** [Configuring application environments](https://angular.dev/tools/cli/environments)

Step 1 of the learning path. Your API isn't at the same URL on your computer and in production: the environment files hold those values and the build picks the right one.

Demo page: `/setup/environments` (shows the values of the running build).

---

## 1. Create the files

```bash
ng generate environments
```

```ts
// src/environments/environment.ts → ng build (production)
export const environment = {
    production: true,
    apiUrl: 'https://api.my-app.com',
};
```

```ts
// src/environments/environment.development.ts → ng serve
export const environment = {
    production: false,
    apiUrl: 'http://localhost:3000',
};
```

> Both files need the **same properties**, otherwise the build using the other one fails.

---

## 2. How the swap works

`angular.json` > `build` > `configurations` > `development`:

```json
"fileReplacements": [
    {
        "replace": "src/environments/environment.ts",
        "with": "src/environments/environment.development.ts"
    }
]
```

The file is swapped **at build time**. Your code always imports the production file:

```ts
import { environment } from '@env/environment';

private readonly _url = `${environment.apiUrl}/people`;
```

`ng serve` uses the `development` configuration by default, `ng build` uses `production`.

Need to know at runtime? `isDevMode()` from `@angular/core`.

---

## ⚠️ Never put secrets here

Everything in an environment file ends up in the JavaScript the browser downloads. API keys, passwords, tokens: they belong on the server.

---

## 🐛 Troubleshooting

### Production calls `localhost`

Something imports `environment.development` directly. Import `@env/environment`.

### `Property 'x' does not exist on type ...` only on `ng build`

`x` is in one file but not the other. Add it to both.

### My change isn't picked up

`angular.json` changed → restart `ng serve`.

---

**Next:** [Prettier](../prettier/PRETTIER.md) · [Bootstrap](../bootstrap/BOOTSTRAP.md)
