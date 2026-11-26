```ts ✅ a constant you wrote
// only for html that comes from YOUR code, never from a user or an API
private readonly _sanitizer = inject(DomSanitizer);

protected readonly badge: SafeHtml = this._sanitizer.bypassSecurityTrustHtml(
    '<span style="color: crimson">new</span>',
);
```

```ts ❌ user input
// the sanitizer is OFF: <img onerror=...> runs, the token is gone
protected readonly bio = computed(() =>
    this._sanitizer.bypassSecurityTrustHtml(this.user().bio),
);
```

```ts the bypass family
bypassSecurityTrustHtml(value); // [innerHTML]
bypassSecurityTrustUrl(value); // [href], [src]
bypassSecurityTrustResourceUrl(value); // <iframe [src]>, <script [src]>
bypassSecurityTrustStyle(value);
bypassSecurityTrustScript(value);
```
