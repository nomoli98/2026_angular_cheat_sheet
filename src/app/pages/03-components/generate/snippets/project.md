```bash project setup
ng g environments              # src/environments/ + fileReplacements in angular.json
ng g config vitest             # write a config file the CLI hides (vitest | karma | browserslist)
ng g ai-config                 # AGENTS.md / CLAUDE.md + Angular MCP server config
ng g web-worker workers/heavy  # heavy.worker.ts + tsconfig.worker.json
ng g service-worker            # offline cache (ngsw-config.json)
ng g app-shell                 # static shell rendered at build time
```

```bash workspace
ng g application admin                    # 2nd app in projects/admin
ng g library ui-kit                       # reusable library in projects/ui-kit
ng g entry-point forms --project=ui-kit   # ui-kit/forms secondary entry point
ng g module shared/legacy                 # NgModule (old projects only)
```

```ts heavy.worker.ts
/// <reference lib="webworker" />

addEventListener('message', ({ data }) => {
    const response = `worker response to ${data}`;
    postMessage(response);
});
```
