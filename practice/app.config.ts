import { ApplicationConfig, provideZonelessChangeDetection } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  PreloadAllModules,
  provideRouter,
  withComponentInputBinding,
  withPreloading,
} from '@angular/router';
import { routes } from './app.routes';

// Angular 22, standalone, zoneless, Signals, OnPush components.
// withComponentInputBinding: route params / query params arrive as inputs.
// withPreloading(PreloadAllModules): lazy chunks fetch quietly after the
// first render. Trade-off: bandwidth for speed — consider a selective
// strategy before preloading a large admin area.
export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(withFetch()),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withPreloading(PreloadAllModules),
    ),
  ],
};
