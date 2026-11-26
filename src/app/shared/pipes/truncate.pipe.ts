import { Pipe, PipeTransform } from '@angular/core';

// {{ text | truncate }} → 20 chars + '…'   ·   {{ text | truncate: 5 : '...' }}
@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
    transform(value: string | null | undefined, max = 20, ending = '…'): string {
        if (!value) return '';
        return value.length > max ? value.slice(0, max).trimEnd() + ending : value;
    }
}
