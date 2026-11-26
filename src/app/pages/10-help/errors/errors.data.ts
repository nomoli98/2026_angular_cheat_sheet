// the error list shown on /help/errors (same entries as ERRORS.md)

export type ErrorCategory =
    | 'Template/compile'
    | 'Dependency injection'
    | 'Signals'
    | 'Routing'
    | 'Forms'
    | 'HTTP/API'
    | 'Tests'
    | 'Build/CLI';

export interface ErrorEntry {
    message: string;
    category: ErrorCategory;
    cause: string;
    fix: string;
    code?: string;
    link?: { label: string; path: string };
    keywords?: string;
}

// display order of the groups
export const CATEGORIES: ErrorCategory[] = [
    'Template/compile',
    'Dependency injection',
    'Signals',
    'Routing',
    'Forms',
    'HTTP/API',
    'Tests',
    'Build/CLI',
];

export const ERRORS: ErrorEntry[] = [
    // template / compile
    {
        message: "NG8001: 'app-x' is not a known element",
        category: 'Template/compile',
        cause: 'The child component is used in the template but not listed in the imports of the parent component.',
        fix: 'Add the component class to imports: [...] of the component that uses it. Check the selector spelling too.',
        code: `@Component({
    imports: [ChildComponent], // the class, not the selector
    selector: 'app-parent',
    templateUrl: './parent.component.html',
})`,
        link: { label: 'Inputs', path: '/components/input' },
        keywords: 'unknown element selector import standalone',
    },
    {
        message: "NG8002: Can't bind to 'x' since it isn't a known property of 'y'",
        category: 'Template/compile',
        cause: '[x]="..." on an element/component that has no input called x: the directive (FormsModule, ReactiveFormsModule, RouterLink, your directive) isn\'t imported, or the input name is wrong.',
        fix: 'Import what provides the property (e.g. ReactiveFormsModule for [formGroup], your directive for [appHighlight]), or fix the input name: x = input<...>() in the child.',
        code: `// child: the name in [ ] must be an input
readonly label = input.required<string>();

// parent
imports: [ChildComponent, ReactiveFormsModule, HighlightDirective],`,
        link: { label: 'Directives', path: '/components/directives' },
        keywords: 'bind property input directive formGroup ngModel',
    },
    {
        message: "NG0302: No pipe found with name 'date'",
        category: 'Template/compile',
        cause: 'The pipe is used in the template but not imported in the component.',
        fix: 'Add the pipe class to imports (DatePipe, CurrencyPipe, AsyncPipe, your own pipe...).',
        code: `import { DatePipe } from '@angular/common';

@Component({ imports: [DatePipe], ... })`,
        link: { label: 'Pipes', path: '/template/pipes' },
        keywords: 'pipe date currency async import',
    },
    {
        message: "TypeError: Cannot read properties of undefined (reading 'x')",
        category: 'Template/compile',
        cause: 'The template reads user().name while the data is not loaded yet (undefined / null).',
        fix: 'Guard with @if (or the ?. operator) until the value exists.',
        code: `@if (user(); as u) {
    <p>{{ u.name }}</p>
} @else {
    <p>Loading...</p>
}
<!-- or: {{ user()?.name }} -->`,
        link: { label: 'Responsive binding', path: '/template/responsive-binding' },
        keywords: 'undefined null reading property optional chaining',
    },
    {
        message: 'ExpressionChangedAfterItHasBeenCheckedError (NG0100)',
        category: 'Template/compile',
        cause: 'A value used by the template changed during the check itself (e.g. set in ngAfterViewInit, or a getter that returns a new value each call). Dev mode only.',
        fix: 'Do not change state in ngAfterViewInit / getters. Use a signal + computed so the value is derived, or set it earlier (constructor / ngOnInit).',
        code: `// bad: getter returning a new value each check
get now() { return Date.now(); }

// good: derived value
readonly total = computed(() => this.items().length);`,
        link: { label: 'Lifecycle', path: '/components/lifecycle' },
        keywords: 'NG0100 expression changed checked afterviewinit',
    },
    {
        message: 'viewChild() returns undefined',
        category: 'Template/compile',
        cause: 'Read too early (constructor / ngOnInit) or the element is inside an @if that is false.',
        fix: 'Read it in afterNextRender / ngAfterViewInit, or use it in a computed / effect so it updates when it appears.',
        link: { label: 'Lifecycle', path: '/components/lifecycle' },
        keywords: 'viewChild ElementRef undefined',
    },

    // dependency injection
    {
        message: 'NullInjectorError: No provider for XxxService (NG0201)',
        category: 'Dependency injection',
        cause: "The service has no @Injectable({ providedIn: 'root' }) and is not in any providers array.",
        fix: "Add providedIn: 'root' (one instance for the whole app), or add it to providers of the component / route.",
        code: `@Injectable({ providedIn: 'root' })
export class CartService {}`,
        link: { label: 'Services', path: '/data/services' },
        keywords: 'NG0201 provider service injectable providedIn',
    },
    {
        message: 'NullInjectorError: No provider for HttpClient',
        category: 'Dependency injection',
        cause: 'provideHttpClient() is missing in app.config.ts.',
        fix: 'Add provideHttpClient(withFetch()) to the providers of app.config.ts.',
        code: `// app.config.ts
providers: [provideHttpClient(withFetch())],`,
        link: { label: 'HttpClient', path: '/data/http' },
        keywords: 'HttpClient provideHttpClient app.config',
    },
    {
        message: 'NG0203: inject() must be called from an injection context',
        category: 'Dependency injection',
        cause: 'inject() (or effect(), toSignal()) called inside a method, a subscribe, a setTimeout... instead of a field initializer or the constructor.',
        fix: 'Call inject() as a class field (or in the constructor). In a plain function, call it at the top of a function that runs in an injection context (guard, resolver, interceptor).',
        code: `// good
private readonly _http = inject(HttpClient);

// bad
load() { const http = inject(HttpClient); }`,
        link: { label: 'Services', path: '/data/services' },
        keywords: 'NG0203 inject injection context effect toSignal constructor',
    },
    {
        message: 'NG0200: Circular dependency in DI detected',
        category: 'Dependency injection',
        cause: 'A injects B and B injects A (often a validator directive that provides itself and injects the same token).',
        fix: 'Break the loop: move the shared code to a third service, or inject lazily (Injector + get when needed).',
        link: { label: 'Services', path: '/data/services' },
        keywords: 'NG0200 circular dependency',
    },
    {
        message: 'Two components do not see the same data',
        category: 'Dependency injection',
        cause: 'The service is listed in providers of each component, so each one gets its own instance.',
        fix: "Remove it from the component providers and use providedIn: 'root'.",
        link: { label: 'Services', path: '/data/services' },
        keywords: 'singleton instance shared state providers',
    },

    // signals
    {
        message: 'The page shows the code of a function / [Function]',
        category: 'Signals',
        cause: 'A signal was used without (): {{ count }} prints the function.',
        fix: 'Call the signal: {{ count() }}. Same in @if (user()) and [disabled]="loading()".',
        code: `<p>{{ count() }}</p>`,
        link: { label: 'Signals', path: '/components/signals' },
        keywords: 'function parentheses call signal template',
    },
    {
        message: "The screen doesn't update",
        category: 'Signals',
        cause: 'A plain field changed from a subscribe / timer (OnPush + zoneless: Angular is not told), or list().push(x) mutated the array in place (same reference = no change).',
        fix: 'Use a signal for every value on screen, and always set a NEW array / object.',
        code: `readonly items = signal<string[]>([]);

add(x: string) {
    this.items.update((list) => [...list, x]); // not list.push(x)
}`,
        link: { label: 'Signals', path: '/components/signals' },
        keywords: 'onpush zoneless refresh push array mutate change detection',
    },
    {
        message: 'NG0600: Writing to signals is not allowed in a computed',
        category: 'Signals',
        cause: 'A computed() calls .set() / .update() on another signal.',
        fix: 'A computed only RETURNS a value. To react with a side effect use effect(); to have a writable value that resets use linkedSignal().',
        code: `readonly total = computed(() => this.price() * this.qty());`,
        link: { label: 'Signals', path: '/components/signals' },
        keywords: 'NG0600 computed set update effect linkedSignal',
    },
    {
        message: 'NG0950: Input is required but no value is available yet',
        category: 'Signals',
        cause: 'input.required() is read in the constructor / a field initializer, before the parent has given a value (or a test forgot setInput).',
        fix: 'Read it in a computed, the template, or ngOnInit. In a test: fixture.componentRef.setInput(name, value) before detectChanges().',
        code: `readonly label = input.required<string>();
readonly upper = computed(() => this.label().toUpperCase()); // ok`,
        link: { label: 'Inputs', path: '/components/input' },
        keywords: 'NG0950 input required constructor setInput',
    },
    {
        message: 'toSignal() value is undefined',
        category: 'Signals',
        cause: 'The observable has not emitted yet, so the signal starts as undefined.',
        fix: 'Give an initialValue, or use { requireSync: true } if it emits synchronously.',
        code: `readonly users = toSignal(this.users$, { initialValue: [] });`,
        link: { label: 'Signals', path: '/components/signals' },
        keywords: 'toSignal initialValue observable rxjs',
    },

    // routing
    {
        message: "NG04002: Cannot match any routes. URL Segment: 'x'",
        category: 'Routing',
        cause: 'No route matches the URL: typo, missing route, wrong child path, or a leading slash in path.',
        fix: "Check the path (no leading '/'), the parent's children / loadChildren, and add a '**' fallback route last.",
        code: `{ path: 'users/:id', loadComponent: () => import('./user.component').then((m) => m.UserComponent) },
{ path: '**', redirectTo: '' }, // always last`,
        link: { label: 'Router basics', path: '/routing/basics' },
        keywords: 'NG04002 route match url segment 404 wildcard',
    },
    {
        message: 'Refresh gives 404 after deploy',
        category: 'Routing',
        cause: 'The web server looks for a real file /users/3 and finds none: it must send index.html for every unknown URL.',
        fix: 'Configure the server fallback to index.html (nginx try_files, Netlify _redirects, Apache .htaccess...).',
        code: `# nginx
location / {
    try_files $uri $uri/ /index.html;
}`,
        link: { label: 'Router basics', path: '/routing/basics' },
        keywords: 'deploy refresh 404 nginx fallback index.html server',
    },
    {
        message: 'routerLink does nothing',
        category: 'Routing',
        cause: 'RouterLink is not imported in the component, so routerLink is just an unknown HTML attribute (no error!).',
        fix: 'Add RouterLink (and RouterLinkActive if used) to the imports.',
        code: `imports: [RouterLink, RouterLinkActive],`,
        link: { label: 'Router basics', path: '/routing/basics' },
        keywords: 'routerLink click link import navigation',
    },
    {
        message: 'Route param is undefined',
        category: 'Routing',
        cause: 'withComponentInputBinding() is missing in provideRouter, or the input name does not match the :param name.',
        fix: 'Add withComponentInputBinding() and name the input exactly like the param (:id → id = input<string>()).',
        code: `// app.config.ts
provideRouter(routes, withComponentInputBinding()),

// route: 'users/:id'  →  component
readonly id = input<string>();`,
        link: { label: 'Router basics', path: '/routing/basics' },
        keywords: 'param input binding ActivatedRoute withComponentInputBinding',
    },
    {
        message: 'Guard: infinite redirect / the page never loads',
        category: 'Routing',
        cause: 'The guard redirects to a page that is protected by the same guard (e.g. /login guarded by authGuard).',
        fix: 'Never guard the page you redirect to. Return a UrlTree (router.createUrlTree) instead of navigating inside the guard.',
        code: `export const authGuard: CanActivateFn = () =>
    inject(AuthService).isLogged() || inject(Router).createUrlTree(['/login']);`,
        link: { label: 'Route security', path: '/security/route-security' },
        keywords: 'guard redirect loop canActivate UrlTree login',
    },

    // forms
    {
        message: 'formControlName must be used with a parent formGroup directive',
        category: 'Forms',
        cause: 'formControlName is used without a [formGroup] on a parent element (or outside the form tag).',
        fix: 'Wrap the inputs in <form [formGroup]="form">, with ReactiveFormsModule imported.',
        code: `<form [formGroup]="form" (ngSubmit)="save()">
    <input formControlName="email" />
</form>`,
        link: { label: 'Reactive form', path: '/forms/reactive-form' },
        keywords: 'formControlName formGroup reactive parent',
    },
    {
        message: 'No value accessor for form control name: x',
        category: 'Forms',
        cause: 'formControlName / ngModel / [formField] is on an element that is not a form field (a div, a custom component without ControlValueAccessor).',
        fix: 'Put it on an input / select / textarea, or make your component a form control (ControlValueAccessor / FormValueControl).',
        link: { label: 'Reactive form', path: '/forms/reactive-form' },
        keywords: 'value accessor ControlValueAccessor custom control',
    },
    {
        message: 'NG01352: If ngModel is used within a form tag, the name attribute must be set',
        category: 'Forms',
        cause: '[(ngModel)] inside a <form> needs a name so NgForm can register it.',
        fix: 'Add name="..." (or [ngModelOptions]="{ standalone: true }" if it is not part of the form).',
        code: `<input name="email" [(ngModel)]="email" />`,
        link: { label: 'Template form', path: '/forms/template-form' },
        keywords: 'NG01352 ngModel name form template FormsModule',
    },
    {
        message: "Can't bind to 'formField' since it isn't a known property of 'input'",
        category: 'Forms',
        cause: 'The signal form directive is not imported.',
        fix: 'Add FormField (from @angular/forms/signals) to the component imports.',
        link: { label: 'Signal form', path: '/forms/signal-form' },
        keywords: 'signal form formField import',
    },

    // http / api
    {
        message: 'Http failure response for ...: 0 Unknown Error',
        category: 'HTTP/API',
        cause: 'Status 0 = the request never reached a server: the API is not running, wrong port / URL, or CORS blocked it.',
        fix: 'Start the API (npm run dev), check environment.apiUrl, then look at the Network tab and the console for a CORS message.',
        link: { label: 'Fake API', path: '/data/fake-api' },
        keywords: 'status 0 unknown error connection refused api down',
    },
    {
        message: 'Access ... has been blocked by CORS policy',
        category: 'HTTP/API',
        cause: 'The API is on another origin (port) and does not send Access-Control-Allow-Origin (or the allowed headers, e.g. Authorization).',
        fix: 'Fix it on the SERVER (enable CORS, allow the headers), or use an Angular dev proxy (proxy.conf.json). Never in Angular code.',
        code: `// proxy.conf.json  (ng serve --proxy-config proxy.conf.json)
{ "/api": { "target": "http://localhost:3000", "secure": false } }`,
        link: { label: 'Fake API', path: '/data/fake-api' },
        keywords: 'cors origin preflight proxy header authorization',
    },
    {
        message: 'Nothing happens on http.get (no request in the Network tab)',
        category: 'HTTP/API',
        cause: 'HttpClient observables are cold: no subscribe (or toSignal / firstValueFrom) = no request.',
        fix: 'Subscribe, or use httpResource() / toSignal() / firstValueFrom().',
        code: `this._http.get<User[]>(url).subscribe((users) => this.users.set(users));`,
        link: { label: 'HttpClient', path: '/data/http' },
        keywords: 'subscribe cold observable network request nothing',
    },
    {
        message: '401 Unauthorized / 403 Forbidden',
        category: 'HTTP/API',
        cause: '401 = who are you? (no token, expired or invalid token). 403 = I know you, but you are not allowed (wrong role).',
        fix: '401 → log in again / check the interceptor adds Authorization: Bearer. 403 → check the role, hide the button for that user.',
        link: { label: 'Token explained', path: '/security/token/explain' },
        keywords: '401 403 unauthorized forbidden token role bearer',
    },
    {
        message: 'EmptyError: no elements in sequence',
        category: 'HTTP/API',
        cause: 'firstValueFrom / lastValueFrom on an observable that completed without emitting (e.g. EMPTY, a filter that let nothing through).',
        fix: 'Give a default value, or make sure the observable emits.',
        code: `const user = await firstValueFrom(user$, { defaultValue: null });`,
        link: { label: 'Auth service', path: '/security/auth-service' },
        keywords: 'EmptyError firstValueFrom lastValueFrom promise rxjs',
    },
    {
        message: 'The search stops working after one error',
        category: 'HTTP/API',
        cause: 'An error completes the stream: switchMap is dead after the first failed request.',
        fix: 'catchError INSIDE the switchMap, returning of([]).',
        link: { label: 'HttpClient', path: '/data/http' },
        keywords: 'catchError switchMap stream dies rxjs',
    },

    // tests
    {
        message: 'Test: NG0203 inject() must be called from an injection context (guard test)',
        category: 'Tests',
        cause: 'A functional guard uses inject(): calling it directly in a test is outside an injection context.',
        fix: 'Wrap the call in TestBed.runInInjectionContext().',
        code: `const result = TestBed.runInInjectionContext(() =>
    authGuard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
);`,
        link: { label: 'Route security', path: '/security/route-security' },
        keywords: 'test guard NG0203 runInInjectionContext TestBed',
    },
    {
        message: 'Test: NullInjectorError / NG0201 in TestBed',
        category: 'Tests',
        cause: 'The tested class needs HttpClient, Router, ActivatedRoute... and TestBed has no provider for it.',
        fix: 'Provide them in configureTestingModule: provideHttpClient() + provideHttpClientTesting() (in that order), provideRouter([]).',
        code: `TestBed.configureTestingModule({
    providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
});`,
        link: { label: 'Unit tests', path: '/tests/unit-test' },
        keywords: 'test TestBed NullInjectorError NG0201 provideHttpClientTesting provideRouter',
    },
    {
        message: 'Test: Expected one matching request ..., found none',
        category: 'Tests',
        cause: 'httpTesting.expectOne() ran but no request was made: the method was not called / not subscribed, or the URL differs.',
        fix: 'Call (and subscribe to) the method BEFORE expectOne, and copy the exact URL.',
        link: { label: 'Unit tests', path: '/tests/unit-test' },
        keywords: 'test expectOne HttpTestingController request',
    },
    {
        message: "Test: the HTML didn't change after a click / setInput",
        category: 'Tests',
        cause: 'The view is only updated when change detection runs.',
        fix: 'await fixture.whenStable() (or fixture.detectChanges()) after the action, before reading the DOM.',
        link: { label: 'Unit tests', path: '/tests/unit-test' },
        keywords: 'test detectChanges whenStable DOM fixture',
    },

    // build / cli / typescript
    {
        message: "Property 'x' does not exist on type ... (only on ng build)",
        category: 'Build/CLI',
        cause: 'The key was added to environment.development.ts but not to environment.ts (the production file replaces it).',
        fix: 'Every environment file must have the same keys.',
        link: { label: 'Environments', path: '/setup/environments' },
        keywords: 'environment fileReplacements build production',
    },
    {
        message: 'bundle initial exceeded maximum budget',
        category: 'Build/CLI',
        cause: 'The initial JS is bigger than the budget in angular.json (a big library, everything loaded eagerly).',
        fix: 'Lazy load pages (loadComponent / loadChildren), import only what you need, or raise the budget in angular.json if it is justified.',
        link: { label: 'Angular CLI', path: '/setup/cli' },
        keywords: 'budget bundle size angular.json lazy',
    },
    {
        message: 'Port 4200 is already in use',
        category: 'Build/CLI',
        cause: 'Another ng serve (or app) is still running on that port.',
        fix: 'Stop the other one, or run on another port.',
        code: `ng serve --port 4300`,
        link: { label: 'Angular CLI', path: '/setup/cli' },
        keywords: 'port 4200 EADDRINUSE serve',
    },
    {
        message: 'ng: command not found',
        category: 'Build/CLI',
        cause: 'The Angular CLI is not installed globally (or not in PATH).',
        fix: 'Use npx ng ..., or npm run start, or install it: npm i -g @angular/cli.',
        code: `npx ng serve`,
        link: { label: 'Angular CLI', path: '/setup/cli' },
        keywords: 'ng not recognized cli install npx path',
    },
    {
        message:
            "TS2564: Property 'x' has no initializer and is not definitely assigned in the constructor",
        category: 'Build/CLI',
        cause: 'Strict mode: a class field has a type but no value.',
        fix: 'Give it a value (best: a signal), make it optional (x?: T), or use input() / viewChild() instead of decorators.',
        code: `readonly user = signal<User | null>(null);`,
        link: { label: 'Signals', path: '/components/signals' },
        keywords: 'TS2564 initializer strict property',
    },
    {
        message: "Object is possibly 'null' / 'undefined' (TS2531 / TS18048)",
        category: 'Build/CLI',
        cause: 'Strict null checks: the value can be null and you use it as if it was always there.',
        fix: 'Check it first (if, @if ... as x), use ?. / ??, or narrow the type. Avoid ! unless you are really sure.',
        code: `const name = this.user()?.name ?? 'guest';`,
        link: { label: 'Responsive binding', path: '/template/responsive-binding' },
        keywords: 'TS2531 TS18048 null undefined strict optional',
    },
];
