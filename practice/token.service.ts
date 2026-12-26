import { Injectable, inject } from '@angular/core';
import { MsalService } from '@azure/msal-angular';
import { InteractionRequiredAuthError } from '@azure/msal-browser';
import { environment } from './environment';

// Only for a token OUTSIDE HttpClient — MsalInterceptor handles normal API calls.
@Injectable({ providedIn: 'root' })
export class TokenService {
  private msal = inject(MsalService);

  getToken(useToken: (token: string) => void, showError: () => void): void {
    const account = this.msal.instance.getActiveAccount();
    if (!account) { showError(); return; }
    this.msal.acquireTokenSilent({ account, scopes: [environment.apiScope] }).subscribe({
      next: result => useToken(result.accessToken),
      error: err => {
        if (err instanceof InteractionRequiredAuthError) {
          // Interact exactly once — never loop.
          this.msal.acquireTokenRedirect({ scopes: [environment.apiScope] }).subscribe();
        } else {
          showError();
        }
      },
    });
  }
}
