import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'books',
    loadComponent: () =>
      import('./book-list.component').then((m) => m.BookListComponent),
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./login.component').then((m) => m.LoginComponent),
  },
  { path: '', redirectTo: 'books', pathMatch: 'full' },
];
