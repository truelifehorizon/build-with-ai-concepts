import { Routes } from '@angular/router';
import { MsalGuard } from '@azure/msal-angular';
import { BookListComponent } from './book-list.component';
import { BookFormComponent } from './book-form.component';

export const routes: Routes = [
  { path: 'books', component: BookListComponent }, // public list
  { path: 'books/new', component: BookFormComponent, canActivate: [MsalGuard] },
  { path: '', redirectTo: 'books', pathMatch: 'full' },
];
