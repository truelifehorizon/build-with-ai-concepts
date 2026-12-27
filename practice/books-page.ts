// books-page.ts — loading clears in finalize (complete, error,
// unsubscribe). Empty list = 200 [] success, no Retry.
// Error = message + Retry. Detail 404 is not list handling.
import {
  ChangeDetectionStrategy, Component, DestroyRef,
  inject, signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import type { BookDto } from './book.dto';
import { BooksService } from './books.service';

@Component({
  selector: 'app-books-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <p>Loading books...</p>
    } @else if (error()) {
      <p>{{ error() }}</p>
      <button type="button" (click)="retry()">Retry</button>
    } @else {
      @for (book of books(); track book.id) {
        <p>{{ book.title }} (Author #{{ book.authorId }})</p>
      } @empty {
        <p>No books yet.</p>
      }
    }
  `,
})
export class BooksPage {
  private readonly booksService = inject(BooksService);
  private readonly destroyRef = inject(DestroyRef);

  readonly books = signal<readonly BookDto[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  constructor() {
    this.load();
  }

  retry(): void {
    this.load();
  }

  private load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.booksService.books$
      .pipe(
        finalize(() => this.loading.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: books => this.books.set(books),
        error: () => this.error.set('Load failed.'),
        complete: () => {},
      });
  }
}
