```bash build, test, update
ng build                 # production build → dist/<project>/browser
ng build --configuration development   # not minified, uses environment.development.ts

ng test                  # unit tests (Vitest)
ng lint                  # only if you ran: ng add @angular-eslint/schematics

ng update                # lists what can be updated
ng update @angular/core @angular/cli   # update Angular (one major version at a time)

ng version               # Angular, Node and TypeScript versions
```

```bash deploy dist/
# dist/<project>/browser is a plain static site: copy it to any web server.
# A sub-folder (https://site.com/my-app/)? Tell Angular:
ng build --base-href /my-app/

# The server must send index.html for EVERY unknown URL,
# else refreshing /users/42 gives a 404 (the route only exists in Angular).
```
