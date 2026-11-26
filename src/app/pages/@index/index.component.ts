import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IndexLinkDirective, IndexSearch } from './index-link.directive';
import { LEARNING_PATH, PathStep } from './learning-path';

@Component({
    imports: [RouterLink, IndexLinkDirective],
    providers: [IndexSearch], // one search per page
    selector: 'app-index',
    templateUrl: './index.component.html',
    styleUrl: './index.component.css',
})
export class IndexComponent {
    protected readonly steps = LEARNING_PATH;

    // ?tab= → input(): the back button keeps the tab ('all' when missing or unknown)
    readonly tab = input<string>();
    protected readonly current = computed<string>(() =>
        this.steps.some((s) => s.id === this.tab()) ? this.tab()! : 'all',
    );

    // search text (read by each link)
    protected readonly query = inject(IndexSearch).query;

    // while searching, every step shows
    protected show(step: PathStep): boolean {
        return this.query() !== '' || this.current() === 'all' || this.current() === step.id;
    }
}
