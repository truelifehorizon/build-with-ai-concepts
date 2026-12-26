import { Injectable, computed, signal } from '@angular/core';

// Minimal stand-in so the guard compiles and can be tested. Real sign-in
// (MSAL / identity provider) is covered in the Securing APIs playlist.
// Angular 4 covers services and dependency injection in depth.
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly signedIn = signal(false);
  readonly isSignedIn = computed(() => this.signedIn());

  signIn(): void { this.signedIn.set(true); }
  signOut(): void { this.signedIn.set(false); }
}
