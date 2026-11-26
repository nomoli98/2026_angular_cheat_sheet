import { EnvironmentProviders, inject, Provider } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import Keycloak from 'keycloak-js';
import {
    createInterceptorCondition,
    INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
    includeBearerTokenInterceptor,
    IncludeBearerTokenCondition,
    KEYCLOAK_EVENT_SIGNAL,
} from 'keycloak-angular';
import { environment } from '@env/environment';
import { KeycloakAuthService } from '@core/services/keycloak-auth.service';

// the URLs that get the Keycloak token. NEVER a regex that matches every URL
export const KEYCLOAK_TOKEN_URLS: RegExp[] = [
    new RegExp(`^${escape(environment.authUrl)}/keycloak(/.*)?$`), // auth-server.js
    new RegExp(`^${escape(environment.keycloakApiUrl)}(/.*)?$`), // keycloak-server.mjs
];

/**
 * Everything keycloak-angular needs, for the /security/keycloak routes only (keycloak.routes.ts).
 * A real app: provideKeycloak({ config, initOptions, providers: [...] }) in app.config.ts does all this.
 */
export function provideLazyKeycloak(): (Provider | EnvironmentProviders)[] {
    return [
        // what createAuthGuard, includeBearerTokenInterceptor and *kaHasRoles inject
        { provide: Keycloak, useFactory: () => inject(KeycloakAuthService).keycloak },
        { provide: KEYCLOAK_EVENT_SIGNAL, useFactory: () => inject(KeycloakAuthService).events },

        // which requests get "Authorization: Bearer <keycloak token>"
        {
            provide: INCLUDE_BEARER_TOKEN_INTERCEPTOR_CONFIG,
            useValue: KEYCLOAK_TOKEN_URLS.map((urlPattern) =>
                createInterceptorCondition<IncludeBearerTokenCondition>({ urlPattern }),
            ),
        },

        // a NEW HttpClient for these pages: the app's tokenInterceptor (token version)
        // is not in it, so the two tokens never mix
        provideHttpClient(withFetch(), withInterceptors([includeBearerTokenInterceptor])),
    ];
}

function escape(text: string): string {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
