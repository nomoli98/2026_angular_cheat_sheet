```ts register-request.mapper.ts
// what the form holds (strings everywhere, extra fields like confirmPassword)
export interface RegisterForm {
    name: string;
    email: string;
    password: string;
    confirmPassword: string;
    birthdate: string;
    height: string; // <input type="text"> → string
    gender: GenderEnum;
    subscription: 'free' | 'premium';
    agreeToTerms: boolean;
}

// form → request: clean it, convert it, drop what the API doesn't want
export function RegisterRequestMapper(form: RegisterForm): RegisterRequest {
    return {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password, // never trim a password
        birthdate: form.birthdate,
        height: Number(form.height),
        gender: form.gender,
        subscription: form.subscription,
        agreeToTerms: form.agreeToTerms,
        // confirmPassword: not sent
    };
}
```

```ts register.component.ts
async submit() {
    const request = RegisterRequestMapper(this.form.getRawValue());
    await firstValueFrom(this._authService.register(request));
}
```
