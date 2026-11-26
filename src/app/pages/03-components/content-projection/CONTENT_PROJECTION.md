# Content projection (`ng-content`)

> 📖 **Official docs:** [Content projection](https://angular.dev/guide/components/content-projection)

Step 3 of the learning path. `input()` passes **data** to a child, `<ng-content>` passes **HTML**. The parent writes content between the child's tags, the child decides where it goes.

Demo page: `/components/content-projection`.

---

## When to use it

| You want to pass...                               | Use            |
| ------------------------------------------------- | -------------- |
| a value (string, number, object)                  | `input()`      |
| a piece of HTML (text, buttons, other components) | `<ng-content>` |
| an event back to the parent                       | `output()`     |

Typical: cards, modals, page layouts, buttons with an icon, tabs.

---

## 1. One slot

```html
<!-- button.component.html -->
<button class="btn btn-primary"><ng-content /></button>
```

```html
<!-- parent -->
<app-button>💾 Save</app-button>
```

## 2. Several slots: `select`

```html
<!-- panel.component.html -->
<div class="card">
    <div class="card-header">
        <ng-content select="[panel-title]">Untitled panel</ng-content>
    </div>
    <div class="card-body"><ng-content /></div>
    <div class="card-footer"><ng-content select="footer" /></div>
</div>
```

```html
<!-- parent -->
<app-panel>
    <span panel-title>My title</span>
    <p>Goes in the default slot.</p>
    <footer>My footer</footer>
</app-panel>
```

- `select` takes a CSS selector: an element (`footer`), an attribute (`[panel-title]`), a class (`.actions`).
- Anything matching no `select` goes to the plain `<ng-content />`.

## 3. Fallback content

Text inside `<ng-content>...</ng-content>` shows when the parent gives nothing for that slot.

---

## Good to know

- Projected content **belongs to the parent**: it uses the parent's signals, methods and styles.
- Content is created even if the child hides the slot with `@if`. Hide a wrapper with `[hidden]` instead.
- One piece of content is projected only once.

---

**Next:** [Lifecycle + viewChild](../lifecycle/LIFECYCLE.md)
