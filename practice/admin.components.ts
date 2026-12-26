import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

// Admin shell with its own (nested) outlet: dashboard / loans / members
// swap inside while the admin nav stays on screen.
@Component({
  selector: 'app-admin-shell',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav>
      <a routerLink="dashboard" routerLinkActive="active">Dashboard</a>
      <a routerLink="loans" routerLinkActive="active">Loans</a>
      <a routerLink="members" routerLinkActive="active">Members</a>
    </nav>
    <router-outlet />
  `,
})
export class AdminShellComponent {}

@Component({
  selector: 'app-admin-dashboard', standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h1>Admin dashboard</h1>',
})
export class DashboardComponent {}

@Component({
  selector: 'app-admin-loans', standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h1>Loans</h1>',
})
export class LoansComponent {}

@Component({
  selector: 'app-admin-members', standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<h1>Members</h1>',
})
export class MembersComponent {}
