```ts unsaved-changes.guard.ts
// core/guards/unsaved-changes.guard.ts
export interface HasUnsavedChanges {
    hasUnsavedChanges(): boolean;
}

// gets the component being left as its first argument
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
    if (!component.hasUnsavedChanges()) return true;
    return confirm('You have unsaved changes. Leave this page anyway?');
};
```

```ts unsaved.component.ts
export class UnsavedComponent implements HasUnsavedChanges {
    protected readonly draft = signal<Draft>(EMPTY);
    protected readonly saved = signal<Draft>(EMPTY);
    protected readonly dirty = computed(
        () => this.draft().title !== this.saved().title || this.draft().text !== this.saved().text,
    );

    hasUnsavedChanges(): boolean {
        return this.dirty();
    }
}
```

```ts route-security.routes.ts
{
    path: 'unsaved',
    canDeactivate: [unsavedChangesGuard], // runs when you LEAVE
    loadComponent: () => import('./unsaved/unsaved.component').then((m) => m.UnsavedComponent),
},
```
