// books.service.ts — cold and lazy: no request until subscribed.
// Subscribing twice sends two GET requests.
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import type { Observable } from 'rxjs';
import type { BookDto } from './book.dto';

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);

  readonly books$: Observable<BookDto[]> =
    this.http.get<BookDto[]>('/api/books');

  getBook(id: number): Observable<BookDto> {
    return this.http.get<BookDto>(`/api/books/${id}`);
  }
}
