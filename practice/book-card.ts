import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { BookDto } from './book.dto';

@Component({
  selector: 'app-book-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article>
      <h3>{{ book().title }}</h3>
      <p>Author #{{ book().authorId }}</p>
      @if (isSelected()) {
        <p>Selected</p>
      }
      <button type="button" [attr.aria-pressed]="isSelected()"
        (click)="selected.emit(book().id)">
        Select
      </button>
    </article>
  `,
})
export class BookCard {
  readonly book = input.required<BookDto>();
  readonly isSelected = input(false);
  readonly selected = output<number>();
}
