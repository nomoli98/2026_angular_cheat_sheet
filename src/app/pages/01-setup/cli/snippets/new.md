```bash install + create
# once per computer
npm install -g @angular/cli

# a new project (asks: styles? SSR?)
ng new my-app
cd my-app

# run it → http://localhost:4200 (reloads on save)
ng serve
ng serve --open        # + opens the browser
ng serve --port 4300   # another port
```

```bash add a library
# ng add = npm install + the library's setup (config, imports...)
ng add @angular/material
ng add @ng-bootstrap/ng-bootstrap

# a library without setup: plain npm
npm install bcryptjs
```
