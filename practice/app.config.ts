import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from './api-base-url';
import { authInterceptor, errorInterceptor } from './interceptors';
import { routes } from './app.routes';

// Standalone, zoneless Angular 22: configure once here, inject anywhere.
// Interceptor order matters: requests travel authInterceptor first,
// then errorInterceptor, then the network. Responses and errors unwind
// in reverse, so errorInterceptor sees a failure first on the way back.
export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
    { provide: API_BASE_URL, useValue: '/api' },
  ],
};

// Provider recipe alternatives (same token, different recipe):
//   useClass:   { provide: BooksService, useClass: FakeBooksService }
//               // tests swap the real service for a fake
//   useFactory: { provide: API_BASE_URL, useFactory: () => '/api' }
//               // a function builds the value when logic is needed
