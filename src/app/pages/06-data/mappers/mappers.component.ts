import { Component, computed, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { JsonPipe } from '@angular/common';
import { environment } from '@env/environment';
import { UserEntity } from '@core/entities/user.entity';
import { UserMapper } from '@core/mapper/user.mapper';
import { UserCardMapper } from '@core/mapper/user-card.mapper';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import why from './snippets/why.md';
import mapper from './snippets/mapper.md';
import service from './snippets/service.md';
import view from './snippets/view.md';
import request from './snippets/request.md';
import test from './snippets/test.md';

@Component({
    imports: [CodeSnippetComponent, JsonPipe],
    selector: 'app-mappers',
    templateUrl: './mappers.component.html',
})
export class MappersComponent {
    // page snippets
    protected readonly snippets = { why, mapper, service, view, request, test };

    protected readonly id = signal(1);

    // the RAW answer of the API, on purpose (to show what the mapper removes)
    protected readonly entity = httpResource<UserEntity>(
        () => `${environment.apiUrl}/people/${this.id()}`,
    );

    // entity → response (what services return) → card (what one template needs)
    protected readonly response = computed(() =>
        this.entity.hasValue() ? UserMapper(this.entity.value()) : null,
    );
    protected readonly card = computed(() => {
        const response = this.response();
        return response ? UserCardMapper(response) : null;
    });

    protected previous(): void {
        this.id.update((i) => (i > 1 ? i - 1 : 1));
    }

    protected next(): void {
        this.id.update((i) => i + 1);
    }
}
