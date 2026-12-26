import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { BookDto } from './book.model';

// /books/:id — the ':id' param arrives as a required string input
// (withComponentInputBinding). Navigating 42 -> 43 reuses this component
// and updates the input, so computed values stay correct.
@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!isValid()) {
      <h1>Invalid book id</h1>
      <p>"{{ id() }}" is not a book number.</p>
    } @else if (book.isLoading()) {
      <p>Loading book…</p>
    } @else if (isNotFound()) {
      <h1>Book not found</h1>
      <p>No book with id {{ bookId() }}. <a routerLink="/books">Back to catalogue</a></p>
      <!-- 404: no Retry button — retrying cannot invent the book. -->
    } @else if (book.error()) {
      <p>Could not load this book.</p>
      <button type="button" (click)="book.reload()">Retry</button>
    } @else if (book.value(); as b) {
      <h1>{{ b.title }}</h1>
      <p>Book {{ b.id }} · author {{ b.authorId }}</p>
    }
  `,
})
export class BookDetailComponent {
  id = input.required<string>();

  bookId = computed(() => Number(this.id()));
  isValid = computed(() => Number.isInteger(this.bookId()) && this.bookId() > 0);

  // No request at all for an invalid id (undefined = idle resource).
  book = httpResource<BookDto>(() =>
    this.isValid() ? `/api/books/${this.bookId()}` : undefined,
  );

  isNotFound = computed(() => {
    const err = this.book.error();
    return err instanceof HttpErrorResponse && err.status === 404;
  });
}
