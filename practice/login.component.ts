import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

// returnUrl arrives as a query-param input (set by authGuard). Only allow
// local paths back, never an external URL supplied in the query string.
@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Sign in</h1>
    <button type="button" (click)="signIn()">Sign in (demo)</button>
  `,
})
export class LoginComponent {
  returnUrl = input('/books');

  private auth = inject(AuthService);
  private router = inject(Router);

  signIn(): void {
    this.auth.signIn();
    const target = this.returnUrl().startsWith('/') ? this.returnUrl() : '/books';
    void this.router.navigateByUrl(target);
  }
}
