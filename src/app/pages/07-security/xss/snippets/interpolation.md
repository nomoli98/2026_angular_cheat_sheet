```html comment.component.html
<!-- text: always escaped, the safe default -->
<p>{{ comment().text }}</p>

<!-- attributes too -->
<img [alt]="comment().author" [title]="comment().text" />
```

```html what the browser gets
<p>&lt;img src=x onerror="alert('hacked')"&gt; &lt;b&gt;bold&lt;/b&gt;</p>
```
