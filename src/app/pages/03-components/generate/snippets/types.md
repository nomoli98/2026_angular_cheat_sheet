```bash command
ng g i core/entities/user           # user.ts
ng g i core/entities/user entity    # user.entity.ts (2nd argument = type)
ng g e core/enums/role              # role.ts
ng g e core/enums/role --type=enum  # role.enum.ts
ng g cl core/models/money           # money.ts + money.spec.ts
ng g cl core/models/money --type=model --skip-tests  # money.model.ts
```

```ts user.entity.ts
export interface User {}
```

```ts role.ts
export enum Role {}
```

```ts money.ts
export class Money {}
```
