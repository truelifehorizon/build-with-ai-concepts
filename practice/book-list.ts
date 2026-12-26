import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import type { BookDto } from './book.dto';
import { BookCard } from './book-card';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [BookCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (book of books(); track book.id) {
      <app-book-card [book]="book"
        [isSelected]="book.id === selectedId()"
        (selected)="onSelect($event)" />
    } @empty {
      <p>No books yet.</p>
    }
  `,
})
export class BookList {
  readonly books = input.required<readonly BookDto[]>();
  readonly selectedId = input<number | null>(null);
  readonly selected = output<number>();

  onSelect(id: number): void {
    this.selected.emit(id);
  }
}
