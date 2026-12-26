import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { msalInstance } from './auth.config';

// MSAL v3+ must initialize before bootstrap.
await msalInstance.initialize();
bootstrapApplication(AppComponent, appConfig).catch(err => console.error(err));
