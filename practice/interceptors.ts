import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from './api-base-url';
import { AuthSessionService } from './auth-session.service';

// Functional interceptor: a function taking (req, next). inject() works
// here because interceptors run in an injection context.
// Requests are immutable, so clone before adding the header. The token
// goes ONLY to our own API URLs - never to third-party addresses, or
// credentials leak. No token: pass the original request unchanged.
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthSessionService);
  const baseUrl = inject(API_BASE_URL);
  const token = auth.accessToken();
  if (!token || !req.url.startsWith(`${baseUrl}/`)) {
    return next(req);
  }
  return next(
    req.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};

// Error mapping, once, centrally:
// - 401 Unauthorized: token missing/expired. Clear the session and go
//   to /login ONCE (never redirect again when already there), keeping
//   returnUrl so sign-in can send the user back.
// - 403 Forbidden: signed in but not allowed. Do NOT loop through
//   login; the caller shows a not-allowed message.
// - Everything else (including 404 on a detail read): rethrow with the
//   status intact so the caller can show its own state. Swallowing an
//   error makes failure look like empty data.
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthSessionService);
  const router = inject(Router);
  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401) {
        auth.clear();
        if (!router.url.startsWith('/login')) {
          void router.navigate(['/login'], {
            queryParams: { returnUrl: router.url },
          });
        }
      }
      return throwError(() => err);
    }),
  );
};
