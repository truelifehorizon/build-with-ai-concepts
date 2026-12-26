import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BookDraftService } from './book-draft.service';
import { BooksService } from './books.service';

// Standalone + OnPush, signals drive the view (zoneless).
// providers: [BookDraftService] gives THIS component instance its own
// draft service, shared with its children and destroyed with it.
// BooksService is providedIn: 'root', so every list shares one instance.
//
// List states, kept separate: loading / error with Retry / empty
// (200 [] is success, never 404) / render. A 404 belongs to a detail
// read (GET /api/books/{id}), where it shows not-found with no Retry.
@Component({
  selector: 'app-book-list',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [BookDraftService],
  template: `
    @if (books.isLoading()) {
      <p>Loading books...</p>
    } @else if (books.error()) {
      <p>Could not load books.</p>
      <button type="button" (click)="books.reload()">Retry</button>
    } @else if (books.value().length === 0) {
      <p>No books yet.</p>
    } @else {
      <ul>
        @for (book of books.value(); track book.id) {
          <li>{{ book.title }}</li>
        }
      </ul>
    }
  `,
})
export class BookListComponent {
  private readonly booksService = inject(BooksService);
  private readonly draft = inject(BookDraftService);

  // Field initializer = injection context, so listResource() (and the
  // httpResource inside it) can use inject(). Calling inject() later,
  // inside a click handler, would throw.
  readonly books = this.booksService.listResource();

  get draftTitle(): string {
    return this.draft.title();
  }
}
