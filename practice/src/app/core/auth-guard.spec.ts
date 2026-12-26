import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { describe, expect, it } from 'vitest';
import { Auth } from './auth';
import { authGuard } from './auth-guard';

const route = {} as ActivatedRouteSnapshot;
const state = {} as RouterStateSnapshot;

function runGuard(signedIn: boolean) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Auth, useValue: { signedIn: () => signedIn } },
    ],
  });
  return TestBed.runInInjectionContext(() => authGuard(route, state));
}

describe('authGuard', () => {
  it('redirects to /login when signed out', () => {
    const result = runGuard(false);
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe('/login');
  });

  it('allows activation when signed in', () => {
    expect(runGuard(true)).toBe(true);
  });
});
