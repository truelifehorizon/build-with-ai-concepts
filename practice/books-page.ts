import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import type { BookDto } from './book.dto';
import { BookList } from './book-list';

// Owns the state. Live API state with httpResource arrives in Angular 2;
// here the signal starts with the same BookDto shape GET /api/books returns
// (an empty list would be 200 [], rendered by @empty as "No books yet.").
@Component({
  selector: 'app-books-page',
  standalone: true,
  imports: [BookList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-book-list [books]="books()" [selectedId]="selectedId()"
      (selected)="onSelect($event)" />
  `,
})
export class BooksPage {
  readonly books = signal<readonly BookDto[]>([
    { id: 1, title: 'Dune', authorId: 7 },
    { id: 2, title: 'Emma', authorId: 3 },
    { id: 3, title: 'The Hobbit', authorId: 5 },
  ]);
  readonly selectedId = signal<number | null>(null);

  onSelect(id: number): void {
    this.selectedId.set(id);
  }
}
