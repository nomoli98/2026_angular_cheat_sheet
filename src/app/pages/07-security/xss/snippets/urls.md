```html profile.component.html
<!-- url() = 'javascript:alert(1)' -->
<a [href]="url()">My website</a>

<!-- what the browser gets -->
<a href="unsafe:javascript:alert(1)">My website</a>
```

```ts ❌ bypasses Angular
private readonly _el = inject(ElementRef);

// no sanitizer here: the browser runs whatever is inside
this._el.nativeElement.innerHTML = '<p>' + comment.text + '</p>';
```

```html ✅ let Angular build it
<p>{{ comment().text }}</p>
<!-- or, if it really is html -->
<p [innerHTML]="comment().text"></p>
```
