import { PublicClientApplication, InteractionType } from '@azure/msal-browser';
import { MsalGuardConfiguration, MsalInterceptorConfiguration } from '@azure/msal-angular';
import { environment } from './environment';

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId: environment.spaClientId,
    authority: 'https://login.microsoftonline.com/' + environment.tenantId,
    redirectUri: environment.redirectUri,
    postLogoutRedirectUri: environment.redirectUri,
  },
  cache: { cacheLocation: 'sessionStorage' },
});

export function MSALGuardConfigFactory(): MsalGuardConfiguration {
  return {
    interactionType: InteractionType.Redirect,
    authRequest: { scopes: [environment.apiScope] },
  };
}

export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
  const protectedResourceMap = new Map<string, Array<string>>();
  // Only our API origin gets a token — never a wildcard key.
  protectedResourceMap.set(environment.apiBase, [environment.apiScope]);
  return { interactionType: InteractionType.Redirect, protectedResourceMap };
}
