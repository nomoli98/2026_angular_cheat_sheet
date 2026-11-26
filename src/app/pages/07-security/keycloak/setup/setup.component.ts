import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { environment } from '@env/environment';
import { CodeSnippetComponent } from '@shared/code-snippet/code-snippet.component';
import { KeycloakStatusComponent } from '../status/keycloak-status.component';
import run from './snippets/run.md';
import realm from './snippets/realm.md';
import angular from './snippets/angular.md';
import lazy from './snippets/lazy.md';

@Component({
    imports: [CodeSnippetComponent, RouterLink, KeycloakStatusComponent],
    selector: 'app-keycloak-setup',
    templateUrl: './setup.component.html',
})
export class KeycloakSetupComponent {
    protected readonly snippets = { run, realm, angular, lazy };
    protected readonly _config = environment.keycloak;
}
