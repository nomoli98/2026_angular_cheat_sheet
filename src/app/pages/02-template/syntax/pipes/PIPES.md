# Pipes

> 📖 **Official docs:** [Pipes](https://angular.dev/guide/templates/pipes) · [Date formats](https://angular.dev/api/common/DatePipe#pre-defined-format-options)

Step 2 of the learning path. A pipe **formats a value for display** in the template, without changing the value in the component.

Demo page: `/template/pipes`.

---

## 1. Syntax

```html
{{ value | pipe }} {{ value | pipe: arg1 : arg2 }} {{ value | pipeA | pipeB }}
<!-- left to right -->
```

Every pipe must be in the component's `imports`, like a component:

```ts
import { DatePipe, CurrencyPipe } from '@angular/common';

@Component({ imports: [DatePipe, CurrencyPipe], ... })
```

---

## 2. The built-in pipes you'll use

| Pipe        | Example                                    | Result                                                                  |
| ----------- | ------------------------------------------ | ----------------------------------------------------------------------- |
| `uppercase` | `'bob' \| uppercase`                       | `BOB`                                                                   |
| `lowercase` | `'BOB' \| lowercase`                       | `bob`                                                                   |
| `titlecase` | `'bob martin' \| titlecase`                | `Bob Martin`                                                            |
| `date`      | `today \| date`                            | `Nov 26, 2026`                                                          |
|             | `today \| date: 'dd/MM/yyyy'`              | `26/11/2026`                                                            |
|             | `today \| date: 'EEEE d MMMM, HH:mm'`      | `Thursday 26 November, 15:30`                                           |
|             | `'2000-09-22' \| date: 'longDate'`         | `September 22, 2000`                                                    |
| `currency`  | `1234.5 \| currency`                       | `$1,234.50`                                                             |
|             | `1234.5 \| currency: 'EUR'`                | `€1,234.50`                                                             |
| `percent`   | `0.42 \| percent`                          | `42%`                                                                   |
| `number`    | `3.14159 \| number: '1.0-2'`               | `3.14`                                                                  |
| `json`      | `user \| json`                             | the object as text (debug)                                              |
| `keyvalue`  | `@for (e of obj \| keyvalue; track e.key)` | loop over an object                                                     |
| `async`     | `users$ \| async`                          | subscribes to an Observable (see [HTTP](../../../06-data/http/HTTP.md)) |

`number: '1.0-2'` = at least **1** digit before the dot, **0 to 2** decimals.

`date` accepts a `Date`, a timestamp or an ISO string (`'2000-09-22'`), so you can format API dates directly.

---

## 3. Your own pipe

```bash
ng g pipe shared/pipes/truncate
```

```ts
import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
    transform(value: string | null | undefined, max = 20, ending = '…'): string {
        if (!value) return '';
        return value.length > max ? value.slice(0, max).trimEnd() + ending : value;
    }
}
```

```html
{{ description() | truncate }} {{ description() | truncate: 10 : '...' }}
```

- `transform()`'s **first** parameter is the value on the left of `|`, the others are the `:` args.
- Pipes are **pure**: `transform()` only runs again when its inputs change. Cheaper than calling a method in the template (`{{ format(x) }}` runs on every check).

---

## Pipe or `computed()`?

- Formatting reused in many templates (dates, money, truncate) → **pipe**.
- A value that only this component needs (a filtered list, a total) → **`computed()`** (see [Signals](../../../03-components/signals/SIGNALS.md)).

---

## 🐛 Troubleshooting

### `No pipe found with name 'date'`

`DatePipe` isn't in the component's `imports`.

### My pipe doesn't update after `list.push(x)`

Pure pipes only see a **new reference**. Use `list.update(l => [...l, x])`.

### I sent the formatted date to the API

Pipes are for display only. Keep the raw value in your data.

---

**Next:** [Signals](../../../03-components/signals/SIGNALS.md)
