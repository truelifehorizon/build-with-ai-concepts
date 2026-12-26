import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { BooksApi } from '../data/books-api';
import { BookDto } from '../models/book-dto';

// Detail contract: 404 is its own state, with NO Retry button.
@Component({
  selector: 'app-book-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading()) {
      <p>Loading book...</p>
    } @else if (notFound()) {
      <p>Book not found.</p>
    } @else if (error()) {
      <p>{{ error() }}</p>
      <button type="button" (click)="load()">Retry</button>
    } @else if (book(); as b) {
      <h1>{{ b.title }}</h1>
      <p>Author ID {{ b.authorId }}</p>
    }
  `,
})
export class BookDetailPage implements OnInit {
  private readonly api = inject(BooksApi);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly book = signal<BookDto | null>(null);
  readonly loading = signal(true);
  readonly notFound = signal(false);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading.set(true);
    this.notFound.set(false);
    this.error.set(null);
    this.api
      .getBook(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (book) => {
          this.book.set(book);
          this.loading.set(false);
        },
        error: (err: HttpErrorResponse) => {
          this.loading.set(false);
          if (err.status === 404) {
            this.notFound.set(true);
          } else {
            this.error.set('Could not load book.');
          }
        },
      });
  }
}
