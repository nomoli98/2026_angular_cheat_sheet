```bash command
ng g interceptor core/interceptors/token    # token-interceptor.ts
ng g r core/resolvers/user                  # user-resolver.ts
# same options as guard: --functional=false · --type-separator=. · --flat=false · --skip-tests
```

```ts token-interceptor.ts
import { HttpInterceptorFn } from '@angular/common/http';

// register it: provideHttpClient(withInterceptors([tokenInterceptor]))
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
    return next(req);
};
```

```ts user-resolver.ts
import { ResolveFn } from '@angular/router';

// change boolean to the type you load: ResolveFn<User>
export const userResolver: ResolveFn<boolean> = (route, state) => {
    return true;
};
```
