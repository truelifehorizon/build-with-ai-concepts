import { ChangeDetectionStrategy, Component } from '@angular/core';

// Placeholder route target for the error interceptor's 401 redirect.
// Real sign-in is owned by the Securing APIs playlist (MSAL); this page
// only proves the redirect lands somewhere honest, once, with no loop.
@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<p>Please sign in to see the library catalogue.</p>`,
})
export class LoginComponent {}
