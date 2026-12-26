import { InjectionToken } from '@angular/core';

// A value dependency, not a class: the API base URL.
// Provided once in app.config.ts with useValue: '/api'.
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL');
