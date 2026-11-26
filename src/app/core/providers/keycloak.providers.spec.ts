import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { KeycloakEventType } from 'keycloak-angular';
import { provideLazyKeycloak } from './keycloak.providers';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';
import { environment } from '@env/environment';

describe('provideLazyKeycloak (includeBearerTokenInterceptor)', () => {
    let http: HttpClient;
    let httpTesting: HttpTestingController;
    const keycloak = {
        authenticated: true,
        token: 'kc.token',
        updateToken: vi.fn(async () => true),
    };

    beforeEach(() => {
        keycloak.authenticated = true;
        TestBed.configureTestingModule({
            providers: [
                provideLazyKeycloak(), // under test
                provideHttpClientTesting(),
                {
                    provide: KeycloakAuthService,
                    useValue: { keycloak, events: signal({ type: KeycloakEventType.Ready }) },
                },
            ],
        });
        http = TestBed.inject(HttpClient);
        httpTesting = TestBed.inject(HttpTestingController);
    });

    afterEach(() => httpTesting.verify());

    // the interceptor waits for updateToken() (a promise) before sending
    async function headerFor(url: string): Promise<string | null> {
        const done = firstValueFrom(http.get(url));
        await new Promise((resolve) => setTimeout(resolve)); // let the promise settle
        const req = httpTesting.expectOne(url);
        const header = req.request.headers.get('Authorization');
        req.flush({});
        await done;
        return header;
    }

    it('adds the Keycloak token to auth-server.js /keycloak/*', async () => {
        expect(await headerFor(`${environment.authUrl}/keycloak/me`)).toBe('Bearer kc.token');
    });

    it('adds it to keycloak-server.mjs', async () => {
        expect(await headerFor(`${environment.keycloakApiUrl}/admin`)).toBe('Bearer kc.token');
    });

    it('never sends it to the token-version routes or json-server', async () => {
        expect(await headerFor(`${environment.authUrl}/token/me`)).toBeNull();
        expect(await headerFor(`${environment.apiUrl}/people`)).toBeNull();
    });

    it('sends nothing when logged out', async () => {
        keycloak.authenticated = false;
        expect(await headerFor(`${environment.keycloakApiUrl}/me`)).toBeNull();
    });
});
