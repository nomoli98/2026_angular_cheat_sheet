```bash generate
# ng g = ng generate. The path is relative to src/app/
ng g component pages/users/user-list      # user-list.component.ts / .html (+ .css, .spec.ts)
ng g service core/services/user           # user.service.ts
ng g guard core/guards/auth               # asks: CanActivate? CanMatch?...
ng g interceptor core/interceptors/token
ng g pipe shared/pipes/truncate
ng g directive shared/directives/highlight
ng g resolver core/resolvers/user
ng g interface core/entities/user --type=entity   # user.entity.ts
ng g enum core/enums/role

# useful flags
ng g c pages/home --skip-tests      # no .spec.ts
ng g c pages/home --inline-style    # styles inside the .ts
ng g c pages/home --dry-run         # show what WOULD be created
```

```json angular.json (defaults for ng g)
"schematics": {
    "@schematics/angular:component": {
        "style": "none",
        "skipTests": true
    }
}
```
