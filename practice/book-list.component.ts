import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { BooksService, BookDto } from './books.service';

// 401 = not authenticated (offer sign-in once). 403 = not allowed (no retry loop).
@Component({
  selector: 'app-book-list', standalone: true,
  template: `
    @if (state() === 'loading') { <p>Loading…</p> }
    @else if (state() === 'sign-in') { <p>Please sign in to continue.</p> }
    @else if (state() === 'denied') { <p>Access denied: you do not have permission.</p> }
    @else if (state() === 'error') { <p>Something went wrong. <button (click)="load()">Retry</button></p> }
    @else if (books().length === 0) { <p>No books yet.</p> }
    @else { @for (b of books(); track b.id) { <p>{{ b.title }}</p> } }`,
})
export class BookListComponent implements OnInit {
  private booksService = inject(BooksService);
  books = signal<BookDto[]>([]);
  state = signal<'loading' | 'ready' | 'sign-in' | 'denied' | 'error'>('loading');

  ngOnInit(): void { this.load(); }
  load(): void {
    this.state.set('loading');
    this.booksService.getBooks().subscribe({
      next: items => { this.books.set(items); this.state.set('ready'); },
      error: (err: HttpErrorResponse) => {
        if (err.status === 401) this.state.set('sign-in');
        else if (err.status === 403) this.state.set('denied');
        else this.state.set('error');
      },
    });
  }
}
