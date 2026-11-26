// The learning path: building an app, step by step.
// Read by the index (one tab per step) and by the step nav (← previous · next →) on every page.
// Add a page here and it shows up in both.

export interface PathLink {
    path: string; // routerLink
    label: string;
}

export interface PathGroup {
    title: string;
    links: PathLink[];
    optional?: boolean; // add-on: "optional" badge on the index, skip it if you want
}

export interface PathStep {
    id: string; // ?tab=<id>
    title: string;
    why: string; // what this step gives you
    next: string; // why you need the next step
    groups: PathGroup[];
}

export const LEARNING_PATH: PathStep[] = [
    {
        id: 'setup',
        title: 'Setup',
        why: 'Create the project, learn the commands and the folders, plug in the tools you will use every day.',
        next: 'You have an empty app → put something on the screen.',
        groups: [
            {
                title: 'Project',
                links: [
                    { path: '/setup/cli', label: 'Angular CLI + project structure' },
                    { path: '/setup/environments', label: 'Environments (dev / prod URLs)' },
                ],
            },
            {
                title: 'Tools',
                links: [
                    { path: '/setup/prettier', label: 'Prettier (format on npm run dev)' },
                    { path: '/setup/bootstrap', label: 'Bootstrap (install + use)' },
                ],
            },
        ],
    },
    {
        id: 'template',
        title: 'Templates',
        why: 'Show data in the HTML, react to clicks, show or repeat parts of the page, format values.',
        next: 'The page grows → split it into components.',
        groups: [
            {
                title: 'Template · Binding',
                links: [
                    { path: '/template/static-binding', label: 'Static Binding' },
                    { path: '/template/responsive-binding', label: 'Responsive Binding' },
                    { path: '/template/event-binding', label: 'Event Binding' },
                    { path: '/template/two-way-binding', label: 'Two Way Binding' },
                ],
            },
            {
                title: 'Template · Syntax',
                links: [
                    { path: '/template/condition', label: 'Conditions' },
                    { path: '/template/loop', label: 'Loops' },
                    { path: '/template/pipes', label: 'Pipes (date, currency, custom)' },
                ],
            },
        ],
    },
    {
        id: 'components',
        title: 'Components',
        why: 'Hold the state in signals, pass data between parent and child, reuse behaviour.',
        next: 'You have several pages → navigate between them.',
        groups: [
            {
                title: 'Create',
                links: [{ path: '/components/generate', label: 'Generate files (ng g)' }],
            },
            {
                title: 'State',
                links: [
                    { path: '/components/signals', label: 'Signals (signal, computed, effect)' },
                ],
            },
            {
                title: 'Parent ↔ child',
                links: [
                    { path: '/components/input', label: 'Input' },
                    { path: '/components/output', label: 'Output' },
                    {
                        path: '/components/content-projection',
                        label: 'Content projection (ng-content)',
                    },
                ],
            },
            {
                title: 'Going further',
                links: [
                    { path: '/components/lifecycle', label: 'Lifecycle + viewChild' },
                    { path: '/components/directives', label: 'Custom directives' },
                ],
            },
        ],
    },
    {
        id: 'routing',
        title: 'Routing',
        why: 'One URL per page, links, URL params, nested pages, 404.',
        next: 'Pages need input from the user → forms.',
        groups: [
            {
                title: 'Routers',
                links: [
                    { path: '/routing/basics', label: 'Basics (links, params, 404)' },
                    { path: '/routing/sub-outlet', label: 'Nested + named outlets' },
                    {
                        path: '/routing/activated-route',
                        label: 'ActivatedRoute (params, query params, data)',
                    },
                ],
            },
        ],
    },
    {
        id: 'forms',
        title: 'Forms',
        why: 'Collect and validate what the user types. Pick ONE kind of form per project.',
        next: 'The form data must be saved somewhere → services and HTTP.',
        groups: [
            {
                title: 'Forms',
                links: [
                    { path: '/forms/template-form', label: 'Template Forms' },
                    { path: '/forms/reactive-form', label: 'Reactive Forms' },
                    { path: '/forms/signal-form', label: 'Signal Forms' },
                ],
            },
            {
                title: 'Forms · Validators',
                links: [
                    { path: '/forms/template-validators', label: 'Template validators' },
                    { path: '/forms/reactive-validators', label: 'Reactive validators' },
                    { path: '/forms/signal-validators', label: 'Signal validators' },
                ],
            },
        ],
    },
    {
        id: 'data',
        title: 'Data',
        why: 'Move the logic out of components into services, call an API, map its data, do the CRUD.',
        next: 'The data belongs to users → log them in and protect it.',
        groups: [
            {
                title: 'Services',
                links: [
                    { path: '/data/services', label: 'Services + dependency injection' },
                    { path: '/data/fake-api', label: 'Fake API (json-server)' },
                ],
            },
            {
                title: 'HTTP',
                links: [
                    { path: '/data/http', label: 'HttpClient, RxJS, httpResource' },
                    { path: '/data/mappers', label: 'Mappers (entity → response)' },
                ],
            },
            {
                title: 'Service (CRUD)',
                links: [
                    { path: '/data/crud/get-all', label: 'Get All' },
                    { path: '/data/crud/get-one', label: 'Get One (id from a form)' },
                    {
                        path: '/data/crud/get-one/route',
                        label: 'Get One (id from the URL: ActivatedRoute)',
                    },
                    {
                        path: '/data/crud/get-one/input',
                        label: 'Get One (id from the URL: input())',
                    },
                    { path: '/data/crud/get-me', label: 'Get Me' },
                    { path: '/data/crud/update-fully', label: 'Update Fully (PUT)' },
                    { path: '/data/crud/update', label: 'Update (PATCH)' },
                    { path: '/data/crud/delete', label: 'Delete' },
                ],
            },
        ],
    },
    {
        id: 'security',
        title: 'Auth & security',
        why: 'Who is the user (authentication), what may they do (authorization), which pages can they open.',
        next: 'It works → make it look good.',
        groups: [
            {
                title: 'Auth',
                links: [
                    { path: '/security/auth-service', label: 'Auth service (guard + toggle)' },
                    { path: '/security/register', label: 'Register' },
                    { path: '/security/login', label: 'Login / Logout' },
                    {
                        path: '/security/authorization',
                        label: 'Authorization (roles, admin guard)',
                    },
                ],
            },
            {
                title: 'Route security',
                links: [
                    {
                        path: '/security/route-security',
                        label: 'Guards: canActivate, canMatch, canDeactivate, resolve',
                    },
                    { path: '/security/xss', label: 'XSS + innerHTML (what Angular protects)' },
                ],
            },
            {
                title: 'Auth · bcrypt',
                links: [
                    { path: '/security/bcrypt/explain', label: 'How it works' },
                    { path: '/security/bcrypt/register', label: 'Register' },
                    { path: '/security/bcrypt/login', label: 'Login / Logout' },
                ],
            },
            {
                title: 'Auth · token',
                links: [
                    { path: '/security/token/explain', label: 'How it works' },
                    { path: '/security/token/register', label: 'Register' },
                    { path: '/security/token/login', label: 'Login / Logout' },
                ],
            },
            {
                // needs Docker: npm run keycloak (KEYCLOAK.md)
                title: 'Auth · Keycloak',
                optional: true,
                links: [
                    { path: '/security/keycloak/setup', label: 'Setup & config (Docker, realm)' },
                    { path: '/security/keycloak/login', label: 'Login / Register / Logout' },
                    { path: '/security/keycloak/roles', label: 'Roles + guards' },
                    { path: '/security/keycloak/api', label: 'Token to API (2 servers)' },
                    {
                        path: '/security/keycloak/sso',
                        label: 'SSO, social login, account & theming',
                    },
                ],
            },
        ],
    },
    {
        id: 'polish',
        title: 'Polish',
        why: 'Finishing touches that users notice.',
        next: 'Before you ship → prove it works with tests.',
        groups: [
            {
                title: 'Theme',
                links: [{ path: '/polish/dark-mode', label: 'Dark mode (theme toggle)' }],
            },
        ],
    },
    {
        id: 'tests',
        title: 'Tests',
        why: 'Unit tests for logic and components, end-to-end tests for whole user journeys.',
        next: 'Something broke? → the common errors page.',
        groups: [
            {
                title: 'Tests',
                links: [
                    { path: '/tests/unit-test', label: 'Unit tests (Vitest)' },
                    { path: '/tests/e2e-test', label: 'E2E tests (Playwright)' },
                ],
            },
        ],
    },
    {
        id: 'help',
        title: 'Troubleshooting',
        why: 'The error messages everybody hits, what they mean and the fix.',
        next: 'It works on your machine → make it run anywhere with Docker.',
        groups: [
            {
                title: 'Help',
                links: [{ path: '/help/errors', label: 'Common errors (and the fix)' }],
            },
        ],
    },
    {
        id: 'deploy',
        title: 'Deploy',
        why: 'Pack the front, the API and the database into containers that start the same way everywhere.',
        next: 'That’s the whole path. Start a project and come back when you forget!',
        groups: [
            {
                title: 'Docker',
                links: [
                    {
                        path: '/deploy/docker-basics',
                        label: 'Docker basics (image, container, install, commands)',
                    },
                    { path: '/deploy/docker-angular', label: 'Angular app (Node build → nginx)' },
                    { path: '/deploy/docker-fake-api', label: 'Fake API (json-server + auth)' },
                    {
                        path: '/deploy/docker-backend',
                        label: 'Spring Boot (Maven) + PostgreSQL',
                    },
                ],
            },
            {
                title: 'Compose',
                links: [
                    {
                        path: '/deploy/docker-compose',
                        label: 'Docker Compose (full stack + nginx proxy)',
                    },
                ],
            },
        ],
    },
];

// every page in order, with its step (for ← previous · next →)
export interface FlatPage extends PathLink {
    stepIndex: number;
    step: PathStep;
}

export const FLAT_PATH: FlatPage[] = LEARNING_PATH.flatMap((step, stepIndex) =>
    step.groups.flatMap((g) => g.links.map((link) => ({ ...link, step, stepIndex }))),
);
