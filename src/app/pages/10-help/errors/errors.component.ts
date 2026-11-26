import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CATEGORIES, ERRORS, ErrorCategory, ErrorEntry } from './errors.data';

// badge color per category
const BADGES: Record<ErrorCategory, string> = {
    'Template/compile': 'text-bg-primary',
    'Dependency injection': 'text-bg-success',
    Signals: 'text-bg-info',
    Routing: 'text-bg-warning',
    Forms: 'text-bg-secondary',
    'HTTP/API': 'text-bg-danger',
    Tests: 'text-bg-dark',
    'Build/CLI': 'text-bg-light border',
};

@Component({
    imports: [RouterLink],
    selector: 'app-errors',
    templateUrl: './errors.component.html',
})
export class ErrorsComponent {
    protected readonly badges = BADGES;
    protected readonly total = ERRORS.length;

    // search box text
    protected readonly query = signal('');

    // entries matching every word of the query
    protected readonly filtered = computed(() => {
        const words = this.query().toLowerCase().split(/\s+/).filter(Boolean);
        if (!words.length) return ERRORS;
        return ERRORS.filter((e) => {
            const text = [e.message, e.category, e.cause, e.fix, e.keywords ?? '']
                .join(' ')
                .toLowerCase();
            return words.every((w) => text.includes(w));
        });
    });

    // filtered entries grouped by category, empty groups removed
    protected readonly groups = computed(() =>
        CATEGORIES.map((category) => ({
            category,
            items: this.filtered().filter((e: ErrorEntry) => e.category === category),
        })).filter((g) => g.items.length > 0),
    );

    protected onSearch(event: Event): void {
        this.query.set((event.target as HTMLInputElement).value);
    }
}
