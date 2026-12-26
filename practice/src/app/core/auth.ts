import { Injectable, signal } from '@angular/core';

// Core: app-wide infrastructure, provided once. Features may use core;
// core must never import a feature.
@Injectable({ providedIn: 'root' })
export class Auth {
  private readonly signedInState = signal(false);
  readonly signedIn = this.signedInState.asReadonly();

  signIn(): void {
    this.signedInState.set(true);
  }

  signOut(): void {
    this.signedInState.set(false);
  }
}
