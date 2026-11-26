import { Injectable, signal } from '@angular/core';

// one log per lifecycle page (providers: [LifecycleLog] on LifecycleComponent)
@Injectable()
export class LifecycleLog {
    readonly lines = signal<string[]>([]);

    add(line: string): void {
        const time = new Date().toLocaleTimeString();
        this.lines.update((l) => [`${time}  ${line}`, ...l].slice(0, 12));
    }

    clear(): void {
        this.lines.set([]);
    }
}
