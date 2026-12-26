import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { BookCard } from '../components/book-card';
import { BooksApi } from '../data/books-api';
import { BookDto } from '../models/book-dto';

// Smart/container page: injects the service, holds state, decides.
// List contract: loading / error+Retry / empty (200 []) / list.
@Component({
  selector: 'app-book-list-page',
  imports: [BookCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Books</h1>
    @if (loading()) {
      <p>Loading books...</p>
    } @else if (error()) {
      <p>{{ error() }}</p>
      <button type="button" (click)="load()">Retry</button>
    } @else if (books().length === 0) {
      <p>No books yet.</p>
    } @else {
      @for (book of books(); track book.id) {
        <app-book-card [book]="book" (selected)="open($event)" />
      }
    }
    @if (selected(); as book) {
      <p>Selected: {{ book.title }}</p>
    }
  `,
})
export class BookListPage implements OnInit {
  private readonly api = inject(BooksApi);
  private readonly destroyRef = inject(DestroyRef);

  readonly books = signal<BookDto[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly selected = signal<BookDto | null>(null);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.api
      .getBooks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (books) => {
          this.books.set(books);
          this.loading.set(false);
        },
        error: () => {
          this.error.set('Could not load books.');
          this.loading.set(false);
        },
      });
  }

  open(book: BookDto): void {
    this.selected.set(book);
  }
}
