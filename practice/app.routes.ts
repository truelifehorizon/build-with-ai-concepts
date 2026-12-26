import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { BookListComponent } from './book-list.component';
import { LoginComponent } from './login.component';
import { NotFoundComponent } from './not-found.component';

// Read top to bottom: first match wins. Wildcard ** stays LAST.
export const routes: Routes = [
  { path: '', redirectTo: 'books', pathMatch: 'full' },
  { path: 'books', component: BookListComponent },
  {
    path: 'books/:id',
    loadComponent: () =>
      import('./book-detail.component').then(m => m.BookDetailComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./admin.routes').then(m => m.ADMIN_ROUTES),
  },
  { path: 'login', component: LoginComponent },
  { path: '**', component: NotFoundComponent },
];
