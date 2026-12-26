import { inject } from '@angular/core';
import { CanActivateFn, CanDeactivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Guard = user experience, NOT security. The API still authorizes every
// request (401 unauthenticated, 403 signed in but not allowed).
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (auth.isSignedIn()) return true;
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url },
  });
};

// canDeactivate example: ask before leaving unsaved edits.
export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> =
  (component) =>
    !component.hasUnsavedChanges() ||
    confirm('You have unsaved edits. Leave anyway?');
