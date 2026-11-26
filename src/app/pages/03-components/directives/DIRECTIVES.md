# Custom directives

> 📖 **Official docs:** [Attribute directives](https://angular.dev/guide/directives/attribute-directives) · [Host elements](https://angular.dev/guide/components/host-elements)

Step 3 of the learning path. A **component** is a class + its own HTML. A **directive** is a class you **add to an existing element** to change how it looks or behaves.

Demo page: `/components/directives`. Code: `shared/directives/`.

---

## When to write one

You're about to copy-paste the same `(mouseenter)`, `(click)` or `[class.x]` on many elements → put it in a directive. Examples in this repo: the form validators in `core/validators/template-form/` and the index search (`pages/@index/index-link.directive.ts`).

---

## 1. The shape

```bash
ng g directive shared/directives/highlight
```

```ts
@Directive({
    selector: '[appHighlight]',
    host: {
        '(mouseenter)': 'hovered.set(true)', // listen to the element's events
        '(mouseleave)': 'hovered.set(false)',
        '[style.backgroundColor]': 'hovered() ? (appHighlight() || "yellow") : null', // bind its properties
        '[class.active]': 'hovered()',
    },
})
export class HighlightDirective {
    readonly appHighlight = input<string>(''); // same name as the selector
    protected readonly hovered = signal(false);
}
```

```html
<p appHighlight>yellow</p>
<p appHighlight="lightgreen">green</p>
<p [appHighlight]="color()">from a signal</p>
```

| Piece                              | Does                                                       |
| ---------------------------------- | ---------------------------------------------------------- |
| `selector: '[appX]'`               | matches elements with the `appX` attribute                 |
| `host: { '(event)': '...' }`       | listens to the element's events (old way: `@HostListener`) |
| `host: { '[prop]': '...' }`        | binds the element's properties (old way: `@HostBinding`)   |
| `input()` named like the selector  | `appX="value"`                                             |
| `output()`                         | `(something)="..."` on the element                         |
| `inject(ElementRef).nativeElement` | the DOM element itself                                     |

---

## 2. Touch the DOM: `appAutofocus`

```ts
@Directive({ selector: '[appAutofocus]' })
export class AutofocusDirective {
    constructor() {
        const el: HTMLElement = inject(ElementRef).nativeElement;
        afterNextRender(() => el.focus());
    }
}
```

## 3. With an output: `appConfirmClick`

```ts
@Directive({ selector: '[appConfirmClick]', host: { '(click)': 'onClick()' } })
export class ConfirmClickDirective {
    readonly appConfirmClick = input('Are you sure?');
    readonly confirmed = output<void>();

    protected onClick() {
        if (confirm(this.appConfirmClick())) this.confirmed.emit();
    }
}
```

```html
<button [appConfirmClick]="'Delete ' + name + '?'" (confirmed)="remove(name)">Delete</button>
```

---

## 🐛 Troubleshooting

### Nothing happens, no error

The directive isn't in the component's `imports`. Angular sees an unknown attribute and ignores it.

### `Can't bind to 'appHighlight' since it isn't a known property of 'p'`

Same cause, with `[appHighlight]`.

---

**Next step:** [Routing](../../04-routing/ROUTING.md)
