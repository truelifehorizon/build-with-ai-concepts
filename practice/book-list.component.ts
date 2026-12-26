import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { BookDto } from './book.model';

// /books?search=dune&page=2 — query params carry view state and arrive as
// inputs with defaults. Empty catalogue = 200 with [] ("No books yet"),
// never a 404 and never an error.
@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Catalogue</h1>
    @if (books.isLoading()) {
      <p>Loading books…</p>
    } @else if (books.error()) {
      <p>Could not load books.</p>
      <button type="button" (click)="books.reload()">Retry</button>
    } @else if (books.value()?.length === 0) {
      <p>No books yet.</p>
    } @else {
      <ul>
        @for (book of books.value(); track book.id) {
          <li><a [routerLink]="['/books', book.id]">{{ book.title }}</a></li>
        }
      </ul>
    }
    <button type="button" (click)="nextPage()">Next page</button>
  `,
})
export class BookListComponent {
  search = input('');
  page = input('1');

  private router = inject(Router);
  pageNumber = computed(() => Number(this.page()) || 1);

  books = httpResource<BookDto[]>(() => {
    const params = new URLSearchParams({
      search: this.search(),
      page: String(this.pageNumber()),
    });
    return `/api/books?${params}`;
  });

  nextPage(): void {
    // 'merge' keeps ?search=... while changing the page.
    void this.router.navigate([], {
      queryParams: { page: this.pageNumber() + 1 },
      queryParamsHandling: 'merge',
    });
  }
}
