import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HasUnsavedChanges } from '@core/guards/unsaved-changes.guard';

interface Draft {
    title: string;
    text: string;
}

const EMPTY: Draft = { title: '', text: '' };

// canDeactivate: unsavedChangesGuard asks hasUnsavedChanges() before leaving
@Component({
    imports: [RouterLink],
    selector: 'app-unsaved',
    templateUrl: './unsaved.component.html',
})
export class UnsavedComponent implements HasUnsavedChanges {
    protected readonly draft = signal<Draft>(EMPTY);
    protected readonly saved = signal<Draft>(EMPTY);

    // dirty = the form differs from the last save
    protected readonly dirty = computed(
        () => this.draft().title !== this.saved().title || this.draft().text !== this.saved().text,
    );

    hasUnsavedChanges(): boolean {
        return this.dirty();
    }

    protected edit(field: keyof Draft, value: string): void {
        this.draft.update((d) => ({ ...d, [field]: value }));
    }

    protected save(): void {
        this.saved.set(this.draft()); // a real app would call the API here
    }

    protected reset(): void {
        this.draft.set(this.saved());
    }
}
