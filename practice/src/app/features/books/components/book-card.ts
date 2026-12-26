import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { BookDto } from '../models/book-dto';

// Presentational: data down through input, events up through output.
// No HTTP, no router, no fetching.
@Component({
  selector: 'app-book-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" (click)="selected.emit(book())">
      <span>{{ book().title }}</span>
      <small>Author ID {{ book().authorId }}</small>
    </button>
  `,
})
export class BookCard {
  readonly book = input.required<BookDto>();
  readonly selected = output<BookDto>();
}
