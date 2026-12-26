import { Injectable, signal } from '@angular/core';

// Placeholder only. Real sign-in (MSAL, Microsoft Authentication Library)
// is owned by the Securing APIs playlist; here the token is just a signal
// so the auth interceptor has something honest to read. Never paste a
// real token into code, a prompt, or a comment.
@Injectable({ providedIn: 'root' })
export class AuthSessionService {
  private readonly token = signal<string | null>(null);

  // Read-only view for interceptors and components.
  readonly accessToken = this.token.asReadonly();

  setToken(token: string | null): void {
    this.token.set(token);
  }

  clear(): void {
    this.token.set(null);
  }
}
