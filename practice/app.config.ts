import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  provideZonelessChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from './api-base-url';

// Standalone, zoneless Angular 22. Zoneless is the default in new
// Angular 22 apps; the provider is written explicitly here so this
// snippet is unambiguous. Signals (including Signal Forms state)
// notify Angular when the view must update.
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter([
      { path: 'books', loadComponent: () =>
          import('./book-form.component').then((m) => m.BookFormComponent) },
      { path: '', redirectTo: 'books', pathMatch: 'full' },
    ]),
    provideHttpClient(),
    { provide: API_BASE_URL, useValue: '/api' },
  ],
};
