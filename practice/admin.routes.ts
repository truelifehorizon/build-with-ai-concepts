import { Routes } from '@angular/router';
import {
  AdminShellComponent,
  DashboardComponent,
  LoansComponent,
  MembersComponent,
} from './admin.components';

// Child paths are relative: 'loans' means /admin/loans, rendered in the
// admin shell's nested router-outlet. One lazy chunk on first entry.
export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent },
      { path: 'loans', component: LoansComponent },
      { path: 'members', component: MembersComponent },
    ],
  },
];
