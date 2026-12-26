import { InjectionToken } from '@angular/core';

// A value dependency, not a class: the API base URL.
// Provided once in app.config.ts with useValue: '/api'.
// Tests can provide a different value without touching any service.
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');
