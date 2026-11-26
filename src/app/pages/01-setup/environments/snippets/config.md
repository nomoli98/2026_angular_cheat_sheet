```json angular.json
"configurations": {
    "development": {
        "fileReplacements": [
            {
                "replace": "src/environments/environment.ts",
                "with": "src/environments/environment.development.ts"
            }
        ]
    }
}
```

```ts user.service.ts
import { environment } from '@env/environment'; // ALWAYS this file, never .development
import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';

@Service()
export class UserService {
    private readonly _http = inject(HttpClient);
    private readonly _url = `${environment.apiUrl}/people`;

    getAll() {
        return this._http.get(this._url);
    }
}
```
