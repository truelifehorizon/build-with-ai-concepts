// Angular 2 practice — Signals, State & httpResource.
// Canonical contract: BookDto { id, title, authorId }.
// CreateBookDto { title, authorId } — no id, the server assigns it.
// Angular 22 standalone, zoneless, OnPush. In app.config.ts:
//   providers: [provideHttpClient(), provideZonelessChangeDetection()]
// Hand-reviewed against the Angular 22 httpResource API, not compiled here.
//
// Branch order is the lesson:
//   loading, then error + Retry, then empty (200 with [] is success,
//   never a 404, no Retry), then the list with its own search @empty.
// Reading value() in the error state throws, so error is checked first
// and filteredBooks guards with hasValue().
import {
  ChangeDetectionStrategy, Component, computed, effect, inject, signal,
} from '@angular/core';
import { HttpClient, httpResource } from '@angular/common/http';

export interface BookDto { id: number; title: string; authorId: number; }
export interface CreateBookDto { title: string; authorId: number; }

@Component({
  selector: 'app-book-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input [value]="search()"
           (input)="search.set($any($event.target).value)"
           placeholder="Search books" />
    @if (books.isLoading()) {
      <p>Loading books...</p>
    } @else if (books.error()) {
      <p>Could not load books.</p>
      <button (click)="books.reload()">Retry</button>
    } @else if (books.value().length === 0) {
      <p>No books yet.</p>
    } @else {
      <ul>
        @for (book of filteredBooks(); track book.id) {
          <li>{{ book.title }}</li>
        } @empty {
          <li>No books match your search.</li>
        }
      </ul>
    }
    @if (addError()) { <p>{{ addError() }}</p> }
  `,
})
export class BookList {
  private readonly http = inject(HttpClient);

  readonly search = signal('');
  readonly addError = signal('');

  // Read: httpResource, no subscribe needed. defaultValue keeps the
  // type BookDto[] (never undefined) before the first response.
  readonly books = httpResource<BookDto[]>(() => '/api/books',
    { defaultValue: [] });

  // Derived state: computed, never stored twice, never copied by effect.
  readonly filteredBooks = computed(() => {
    if (!this.books.hasValue()) return [];
    const term = this.search().trim().toLowerCase();
    return this.books.value()
      .filter(b => b.title.toLowerCase().includes(term));
  });

  constructor() {
    // Side effect only: remember the search outside Angular rendering.
    effect(() => {
      localStorage.setItem('book-search', this.search());
    });
  }

  // Write: HttpClient once on click, then reload from the server.
  add(dto: CreateBookDto): void {
    this.http.post<BookDto>('/api/books', dto).subscribe({
      next: () => this.books.reload(),
      error: () => this.addError.set('Could not add the book.'),
    });
  }
}
