import { CanDeactivateFn } from '@angular/router';

// any component with unsaved work implements this
export interface HasUnsavedChanges {
    hasUnsavedChanges(): boolean;
}

// leaving the page: ask first if there is unsaved work
export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
    if (!component.hasUnsavedChanges()) return true;
    return confirm('You have unsaved changes. Leave this page anyway?');
};
