# Common errors (and the fix)

> 📖 **Official docs:** [Error reference](https://angular.dev/errors)

Step 10 of the learning path. The errors every junior meets in the first weeks: the message, why it happens, how to fix it.

Demo page: `/help/errors` (searchable).

---

## How to read an Angular error

1. Read the **first red line** in the console. The rest is often a consequence of it.
2. It has a code like `NG0203`? Open `https://angular.dev/errors/NG0203`: explanation + usual fix.
3. Find **your** file in the stack (`user.component.ts:42`), skip the `node_modules` / `chunk-xxx.js` lines.
4. Build errors give `file:line:col` and a `TSxxxx` / `NG8xxx` code: fix the first one, the others often disappear.
5. HTTP problem? DevTools → **Network**: is there a request at all? Which URL, which status (0, 401, 404, 500)?

---

## Template/compile

### `NG8001: 'app-x' is not a known element`

**Cause:** The child component is used in the template but not listed in the imports of the parent component.

**Fix:** Add the component class to imports: [...] of the component that uses it. Check the selector spelling too.

```ts
@Component({
    imports: [ChildComponent], // the class, not the selector
    selector: 'app-parent',
    templateUrl: './parent.component.html',
})
```

Demo: `/components/input` · Guide: [INPUT.md](../../03-components/input/INPUT.md)

### `NG8002: Can't bind to 'x' since it isn't a known property of 'y'`

**Cause:** [x]="..." on an element/component that has no input called x: the directive (FormsModule, ReactiveFormsModule, RouterLink, your directive) isn't imported, or the input name is wrong.

**Fix:** Import what provides the property (e.g. ReactiveFormsModule for [formGroup], your directive for [appHighlight]), or fix the input name: x = input<...>() in the child.

```ts
// child: the name in [ ] must be an input
readonly label = input.required<string>();

// parent
imports: [ChildComponent, ReactiveFormsModule, HighlightDirective],
```

Demo: `/components/directives` · Guide: [DIRECTIVES.md](../../03-components/directives/DIRECTIVES.md)

### `NG0302: No pipe found with name 'date'`

**Cause:** The pipe is used in the template but not imported in the component.

**Fix:** Add the pipe class to imports (DatePipe, CurrencyPipe, AsyncPipe, your own pipe...).

```ts
import { DatePipe } from '@angular/common';

@Component({ imports: [DatePipe], ... })
```

Demo: `/template/pipes` · Guide: [PIPES.md](../../02-template/syntax/pipes/PIPES.md)

### `TypeError: Cannot read properties of undefined (reading 'x')`

**Cause:** The template reads user().name while the data is not loaded yet (undefined / null).

**Fix:** Guard with @if (or the ?. operator) until the value exists.

```ts
@if (user(); as u) {
    <p>{{ u.name }}</p>
} @else {
    <p>Loading...</p>
}
<!-- or: {{ user()?.name }} -->
```

Demo: `/template/responsive-binding` · Guide: [BINDING.md](../../02-template/binding/BINDING.md)

### `ExpressionChangedAfterItHasBeenCheckedError (NG0100)`

**Cause:** A value used by the template changed during the check itself (e.g. set in ngAfterViewInit, or a getter that returns a new value each call). Dev mode only.

**Fix:** Do not change state in ngAfterViewInit / getters. Use a signal + computed so the value is derived, or set it earlier (constructor / ngOnInit).

```ts
// bad: getter returning a new value each check
get now() { return Date.now(); }

// good: derived value
readonly total = computed(() => this.items().length);
```

Demo: `/components/lifecycle` · Guide: [LIFECYCLE.md](../../03-components/lifecycle/LIFECYCLE.md)

### `viewChild() returns undefined`

**Cause:** Read too early (constructor / ngOnInit) or the element is inside an @if that is false.

**Fix:** Read it in afterNextRender / ngAfterViewInit, or use it in a computed / effect so it updates when it appears.

Demo: `/components/lifecycle` · Guide: [LIFECYCLE.md](../../03-components/lifecycle/LIFECYCLE.md)

## Dependency injection

### `NullInjectorError: No provider for XxxService (NG0201)`

**Cause:** The service has no @Injectable({ providedIn: 'root' }) and is not in any providers array.

**Fix:** Add providedIn: 'root' (one instance for the whole app), or add it to providers of the component / route.

```ts
@Injectable({ providedIn: 'root' })
export class CartService {}
```

Demo: `/data/services` · Guide: [SERVICES.md](../../06-data/services/SERVICES.md)

### `NullInjectorError: No provider for HttpClient`

**Cause:** provideHttpClient() is missing in app.config.ts.

**Fix:** Add provideHttpClient(withFetch()) to the providers of app.config.ts.

```ts
// app.config.ts
providers: [provideHttpClient(withFetch())],
```

Demo: `/data/http` · Guide: [HTTP.md](../../06-data/http/HTTP.md)

### `NG0203: inject() must be called from an injection context`

**Cause:** inject() (or effect(), toSignal()) called inside a method, a subscribe, a setTimeout... instead of a field initializer or the constructor.

**Fix:** Call inject() as a class field (or in the constructor). In a plain function, call it at the top of a function that runs in an injection context (guard, resolver, interceptor).

```ts
// good
private readonly _http = inject(HttpClient);

// bad
load() { const http = inject(HttpClient); }
```

Demo: `/data/services` · Guide: [SERVICES.md](../../06-data/services/SERVICES.md)

### `NG0200: Circular dependency in DI detected`

**Cause:** A injects B and B injects A (often a validator directive that provides itself and injects the same token).

**Fix:** Break the loop: move the shared code to a third service, or inject lazily (Injector + get when needed).

Demo: `/data/services` · Guide: [SERVICES.md](../../06-data/services/SERVICES.md)

### `Two components do not see the same data`

**Cause:** The service is listed in providers of each component, so each one gets its own instance.

**Fix:** Remove it from the component providers and use providedIn: 'root'.

Demo: `/data/services` · Guide: [SERVICES.md](../../06-data/services/SERVICES.md)

## Signals

### `The page shows the code of a function / [Function]`

**Cause:** A signal was used without (): {{ count }} prints the function.

**Fix:** Call the signal: {{ count() }}. Same in @if (user()) and [disabled]="loading()".

```html
<p>{{ count() }}</p>
```

Demo: `/components/signals` · Guide: [SIGNALS.md](../../03-components/signals/SIGNALS.md)

### `The screen doesn't update`

**Cause:** A plain field changed from a subscribe / timer (OnPush + zoneless: Angular is not told), or list().push(x) mutated the array in place (same reference = no change).

**Fix:** Use a signal for every value on screen, and always set a NEW array / object.

```ts
readonly items = signal<string[]>([]);

add(x: string) {
    this.items.update((list) => [...list, x]); // not list.push(x)
}
```

Demo: `/components/signals` · Guide: [SIGNALS.md](../../03-components/signals/SIGNALS.md)

### `NG0600: Writing to signals is not allowed in a computed`

**Cause:** A computed() calls .set() / .update() on another signal.

**Fix:** A computed only RETURNS a value. To react with a side effect use effect(); to have a writable value that resets use linkedSignal().

```ts
readonly total = computed(() => this.price() * this.qty());
```

Demo: `/components/signals` · Guide: [SIGNALS.md](../../03-components/signals/SIGNALS.md)

### `NG0950: Input is required but no value is available yet`

**Cause:** input.required() is read in the constructor / a field initializer, before the parent has given a value (or a test forgot setInput).

**Fix:** Read it in a computed, the template, or ngOnInit. In a test: fixture.componentRef.setInput(name, value) before detectChanges().

```ts
readonly label = input.required<string>();
readonly upper = computed(() => this.label().toUpperCase()); // ok
```

Demo: `/components/input` · Guide: [INPUT.md](../../03-components/input/INPUT.md)

### `toSignal() value is undefined`

**Cause:** The observable has not emitted yet, so the signal starts as undefined.

**Fix:** Give an initialValue, or use { requireSync: true } if it emits synchronously.

```ts
readonly users = toSignal(this.users$, { initialValue: [] });
```

Demo: `/components/signals` · Guide: [SIGNALS.md](../../03-components/signals/SIGNALS.md)

## Routing

### `NG04002: Cannot match any routes. URL Segment: 'x'`

**Cause:** No route matches the URL: typo, missing route, wrong child path, or a leading slash in path.

**Fix:** Check the path (no leading '/'), the parent's children / loadChildren, and add a '**' fallback route last.

```ts
{ path: 'users/:id', loadComponent: () => import('./user.component').then((m) => m.UserComponent) },
{ path: '**', redirectTo: '' }, // always last
```

Demo: `/routing/basics` · Guide: [ROUTING.md](../../04-routing/ROUTING.md)

### `Refresh gives 404 after deploy`

**Cause:** The web server looks for a real file /users/3 and finds none: it must send index.html for every unknown URL.

**Fix:** Configure the server fallback to index.html (nginx try_files, Netlify _redirects, Apache .htaccess...).

```bash
# nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

Demo: `/routing/basics` · Guide: [ROUTING.md](../../04-routing/ROUTING.md)

### `routerLink does nothing`

**Cause:** RouterLink is not imported in the component, so routerLink is just an unknown HTML attribute (no error!).

**Fix:** Add RouterLink (and RouterLinkActive if used) to the imports.

```ts
imports: [RouterLink, RouterLinkActive],
```

Demo: `/routing/basics` · Guide: [ROUTING.md](../../04-routing/ROUTING.md)

### `Route param is undefined`

**Cause:** withComponentInputBinding() is missing in provideRouter, or the input name does not match the :param name.

**Fix:** Add withComponentInputBinding() and name the input exactly like the param (:id → id = input<string>()).

```ts
// app.config.ts
provideRouter(routes, withComponentInputBinding()),

// route: 'users/:id'  →  component
readonly id = input<string>();
```

Demo: `/routing/basics` · Guide: [ROUTING.md](../../04-routing/ROUTING.md)

### `Guard: infinite redirect / the page never loads`

**Cause:** The guard redirects to a page that is protected by the same guard (e.g. /login guarded by authGuard).

**Fix:** Never guard the page you redirect to. Return a UrlTree (router.createUrlTree) instead of navigating inside the guard.

```ts
export const authGuard: CanActivateFn = () =>
    inject(AuthService).isLogged() || inject(Router).createUrlTree(['/login']);
```

Demo: `/security/route-security` · Guide: [AUTH_SERVICE.md](../../07-security/auth-service/AUTH_SERVICE.md)

## Forms

### `formControlName must be used with a parent formGroup directive`

**Cause:** formControlName is used without a [formGroup] on a parent element (or outside the form tag).

**Fix:** Wrap the inputs in <form [formGroup]="form">, with ReactiveFormsModule imported.

```html
<form [formGroup]="form" (ngSubmit)="save()">
    <input formControlName="email" />
</form>
```

Demo: `/forms/reactive-form` · Guide: [REACTIVE_FORM.md](../../05-forms/reactive-form/REACTIVE_FORM.md)

### `No value accessor for form control name: x`

**Cause:** formControlName / ngModel / [formField] is on an element that is not a form field (a div, a custom component without ControlValueAccessor).

**Fix:** Put it on an input / select / textarea, or make your component a form control (ControlValueAccessor / FormValueControl).

Demo: `/forms/reactive-form` · Guide: [REACTIVE_FORM.md](../../05-forms/reactive-form/REACTIVE_FORM.md)

### `NG01352: If ngModel is used within a form tag, the name attribute must be set`

**Cause:** [(ngModel)] inside a <form> needs a name so NgForm can register it.

**Fix:** Add name="..." (or [ngModelOptions]="{ standalone: true }" if it is not part of the form).

```html
<input name="email" [(ngModel)]="email" />
```

Demo: `/forms/template-form` · Guide: [TEMPLATE_FORM.md](../../05-forms/template-form/TEMPLATE_FORM.md)

### `Can't bind to 'formField' since it isn't a known property of 'input'`

**Cause:** The signal form directive is not imported.

**Fix:** Add FormField (from @angular/forms/signals) to the component imports.

Demo: `/forms/signal-form` · Guide: [SIGNAL_FORM.md](../../05-forms/signal-form/SIGNAL_FORM.md)

## HTTP/API

### `Http failure response for ...: 0 Unknown Error`

**Cause:** Status 0 = the request never reached a server: the API is not running, wrong port / URL, or CORS blocked it.

**Fix:** Start the API (npm run dev), check environment.apiUrl, then look at the Network tab and the console for a CORS message.

Demo: `/data/fake-api` · Guide: [FAKE-API.md](../../../../../fake-api/FAKE-API.md)

### `Access ... has been blocked by CORS policy`

**Cause:** The API is on another origin (port) and does not send Access-Control-Allow-Origin (or the allowed headers, e.g. Authorization).

**Fix:** Fix it on the SERVER (enable CORS, allow the headers), or use an Angular dev proxy (proxy.conf.json). Never in Angular code.

```json
// proxy.conf.json  (ng serve --proxy-config proxy.conf.json)
{ "/api": { "target": "http://localhost:3000", "secure": false } }
```

Demo: `/data/fake-api` · Guide: [FAKE-API.md](../../../../../fake-api/FAKE-API.md)

### `Nothing happens on http.get (no request in the Network tab)`

**Cause:** HttpClient observables are cold: no subscribe (or toSignal / firstValueFrom) = no request.

**Fix:** Subscribe, or use httpResource() / toSignal() / firstValueFrom().

```ts
this._http.get<User[]>(url).subscribe((users) => this.users.set(users));
```

Demo: `/data/http` · Guide: [HTTP.md](../../06-data/http/HTTP.md)

### `401 Unauthorized / 403 Forbidden`

**Cause:** 401 = who are you? (no token, expired or invalid token). 403 = I know you, but you are not allowed (wrong role).

**Fix:** 401 → log in again / check the interceptor adds Authorization: Bearer. 403 → check the role, hide the button for that user.

Demo: `/security/token/explain` · Guide: [TOKEN.md](../../07-security/token/TOKEN.md)

### `EmptyError: no elements in sequence`

**Cause:** firstValueFrom / lastValueFrom on an observable that completed without emitting (e.g. EMPTY, a filter that let nothing through).

**Fix:** Give a default value, or make sure the observable emits.

```ts
const user = await firstValueFrom(user$, { defaultValue: null });
```

Demo: `/security/auth-service` · Guide: [AUTH_SERVICE.md](../../07-security/auth-service/AUTH_SERVICE.md)

### `The search stops working after one error`

**Cause:** An error completes the stream: switchMap is dead after the first failed request.

**Fix:** catchError INSIDE the switchMap, returning of([]).

Demo: `/data/http` · Guide: [HTTP.md](../../06-data/http/HTTP.md)

## Tests

### `Test: NG0203 inject() must be called from an injection context (guard test)`

**Cause:** A functional guard uses inject(): calling it directly in a test is outside an injection context.

**Fix:** Wrap the call in TestBed.runInInjectionContext().

```ts
const result = TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
);
```

Demo: `/security/route-security` · Guide: [AUTH_SERVICE.md](../../07-security/auth-service/AUTH_SERVICE.md)

### `Test: NullInjectorError / NG0201 in TestBed`

**Cause:** The tested class needs HttpClient, Router, ActivatedRoute... and TestBed has no provider for it.

**Fix:** Provide them in configureTestingModule: provideHttpClient() + provideHttpClientTesting() (in that order), provideRouter([]).

```ts
TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
});
```

Demo: `/tests/unit-test` · Guide: [UNIT_TEST.md](../../09-tests/unit-test/UNIT_TEST.md)

### `Test: Expected one matching request ..., found none`

**Cause:** httpTesting.expectOne() ran but no request was made: the method was not called / not subscribed, or the URL differs.

**Fix:** Call (and subscribe to) the method BEFORE expectOne, and copy the exact URL.

Demo: `/tests/unit-test` · Guide: [UNIT_TEST.md](../../09-tests/unit-test/UNIT_TEST.md)

### `Test: the HTML didn't change after a click / setInput`

**Cause:** The view is only updated when change detection runs.

**Fix:** await fixture.whenStable() (or fixture.detectChanges()) after the action, before reading the DOM.

Demo: `/tests/unit-test` · Guide: [UNIT_TEST.md](../../09-tests/unit-test/UNIT_TEST.md)

## Build/CLI

### `Property 'x' does not exist on type ... (only on ng build)`

**Cause:** The key was added to environment.development.ts but not to environment.ts (the production file replaces it).

**Fix:** Every environment file must have the same keys.

Demo: `/setup/environments` · Guide: [ENVIRONMENTS.md](../../01-setup/environments/ENVIRONMENTS.md)

### `bundle initial exceeded maximum budget`

**Cause:** The initial JS is bigger than the budget in angular.json (a big library, everything loaded eagerly).

**Fix:** Lazy load pages (loadComponent / loadChildren), import only what you need, or raise the budget in angular.json if it is justified.

Demo: `/setup/cli` · Guide: [CLI.md](../../01-setup/cli/CLI.md)

### `Port 4200 is already in use`

**Cause:** Another ng serve (or app) is still running on that port.

**Fix:** Stop the other one, or run on another port.

```bash
ng serve --port 4300
```

Demo: `/setup/cli` · Guide: [CLI.md](../../01-setup/cli/CLI.md)

### `ng: command not found`

**Cause:** The Angular CLI is not installed globally (or not in PATH).

**Fix:** Use npx ng ..., or npm run start, or install it: npm i -g @angular/cli.

```bash
npx ng serve
```

Demo: `/setup/cli` · Guide: [CLI.md](../../01-setup/cli/CLI.md)

### `TS2564: Property 'x' has no initializer and is not definitely assigned in the constructor`

**Cause:** Strict mode: a class field has a type but no value.

**Fix:** Give it a value (best: a signal), make it optional (x?: T), or use input() / viewChild() instead of decorators.

```ts
readonly user = signal<User | null>(null);
```

Demo: `/components/signals` · Guide: [SIGNALS.md](../../03-components/signals/SIGNALS.md)

### `Object is possibly 'null' / 'undefined' (TS2531 / TS18048)`

**Cause:** Strict null checks: the value can be null and you use it as if it was always there.

**Fix:** Check it first (if, @if ... as x), use ?. / ??, or narrow the type. Avoid ! unless you are really sure.

```ts
const name = this.user()?.name ?? 'guest';
```

Demo: `/template/responsive-binding` · Guide: [BINDING.md](../../02-template/binding/BINDING.md)
