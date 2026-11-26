```json angular.json (this repo)
"schematics": {
    "@schematics/angular:component": {
        "style": "none",
        "skipTests": true,
        "type": "component",
        "standalone": true
    },
    "@schematics/angular:directive": { "type": "directive" },
    "@schematics/angular:service": { "type": "service" },
    "@schematics/angular:guard": { "typeSeparator": "." },
    "@schematics/angular:interceptor": { "typeSeparator": "." },
    "@schematics/angular:pipe": { "typeSeparator": "." },
    "@schematics/angular:resolver": { "typeSeparator": "." }
}
```

```bash result
ng g c pages/user-list
# CREATE src/app/pages/user-list/user-list.component.ts    (type: component)
# CREATE src/app/pages/user-list/user-list.component.html  (no .css, no .spec.ts)

ng g guard core/guards/auth --implements CanActivate
# CREATE src/app/core/guards/auth.guard.ts                 (typeSeparator: .)
# CREATE src/app/core/guards/auth.guard.spec.ts

# a flag on the command line still wins:
ng g c pages/home --style=css --skip-tests=false
```
