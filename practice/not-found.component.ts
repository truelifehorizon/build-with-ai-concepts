import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

// Wildcard ** route: any URL that matched nothing else. No Retry —
// the address itself is wrong; offer the catalogue instead.
@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Page not found</h1>
    <p>That address does not match any page. <a routerLink="/books">Go to the catalogue</a></p>
  `,
})
export class NotFoundComponent {}
