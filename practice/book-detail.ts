// book-detail.ts — detail 404 is separate from list error:
// "Book not found", no Retry button, never retried.
// Hand-reviewed practice snippet, not compiled in CI yet.
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  signal,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { catchError, of, switchMap } from 'rxjs';
import type { BookDto } from './book.dto';
import { BooksService } from './books.service';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (notFound()) {
      <p>Book not found.</p>
    } @else if (book(); as book) {
      <h2>{{ book.title }}</h2>
      <p>Author #{{ book.authorId }}</p>
    } @else {
      <p>Loading...</p>
    }
  `,
})
export class BookDetail {
  private readonly booksService = inject(BooksService);

  readonly id = input.required<number>();
  readonly notFound = signal(false);

  readonly book = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.booksService.getBook(id).pipe(
          catchError((error: unknown) => {
            if (error instanceof HttpErrorResponse && error.status === 404) {
              this.notFound.set(true);
            }
            return of(null);
          }),
        ),
      ),
    ),
    { initialValue: null as BookDto | null },
  );
}
