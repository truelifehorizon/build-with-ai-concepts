// Angular 2 practice — reactive detail request.
// 404 belongs here (one specific book missing), never on the list.
// error() is typed Error | undefined, so read the HTTP number from
// statusCode(). Returning undefined sends no request (status idle).
// Changing selectedId refetches and cancels the stale request, so a
// slow earlier response cannot overwrite the newer book.
// Hand-reviewed against the Angular 22 httpResource API, not compiled here.
import {
  ChangeDetectionStrategy, Component, computed, signal,
} from '@angular/core';
import { httpResource } from '@angular/common/http';
import { BookDto } from './book-list';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (selectedId() === null) {
      <p>Choose a book.</p>
    } @else if (book.isLoading()) {
      <p>Loading book...</p>
    } @else if (notFound()) {
      <p>Book not found.</p>
    } @else if (book.error()) {
      <p>Could not load the book.</p>
      <button (click)="book.reload()">Retry</button>
    } @else if (book.hasValue()) {
      <h2>{{ book.value().title }}</h2>
    }
  `,
})
export class BookDetail {
  readonly selectedId = signal<number | null>(null);

  readonly book = httpResource<BookDto>(() =>
    this.selectedId() === null
      ? undefined
      : `/api/books/${this.selectedId()}`);

  readonly notFound = computed(() => this.book.statusCode() === 404);
}
