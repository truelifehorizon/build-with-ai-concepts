// Placeholders only — replace locally. A SPA (single-page application) has NO client secret.
export const environment = {
  tenantId: '<TENANT_ID>',
  spaClientId: '<SPA_CLIENT_ID>',
  apiBase: 'https://localhost:5001/api',
  apiScope: 'api://library/books.read',
  redirectUri: 'http://localhost:4200', // must match Entra ID registration exactly
};
