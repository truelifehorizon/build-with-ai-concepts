// Angular practice snippet — hand-reviewed, not compiled in CI yet.
// providers: [BookService] on the component would instead give one instance
// per component instance, shared with its children.
import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { BookService } from './books.service';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [AsyncPipe],
  template: `@for (book of books$ | async; track book.id) { <p>{{ book.title }}</p> }`
})
export class BooksComponent {
  private bookService = inject(BookService);
  // alt: constructor(private bookService: BookService) {}
  books$ = this.bookService.getBooks();
}
