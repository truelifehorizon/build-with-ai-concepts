import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-base-url';
import { BookDto, CreateBookDto, UpdateBookDto } from './book-dtos';

// providedIn: 'root' = one shared instance for the whole app, created
// lazily on first use and tree-shaken away if never injected.
// The service exposes intent (getAll, getById, create, update, remove);
// components never build URLs. Note: the generic type BookDto[] is a
// compile-time promise only - it does not validate JSON at runtime.
@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  // GET /api/books -> 200 BookDto[] (empty list is 200 [], never 404)
  getAll(): Observable<BookDto[]> {
    return this.http.get<BookDto[]>(`${this.baseUrl}/books`);
  }

  // GET /api/books/{id} -> 200 BookDto, or 404 when the book is missing
  getById(id: number): Observable<BookDto> {
    return this.http.get<BookDto>(`${this.baseUrl}/books/${id}`);
  }

  // POST /api/books with CreateBookDto (no id) -> 201 BookDto
  create(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<BookDto>(`${this.baseUrl}/books`, dto);
  }

  // PUT /api/books/{id} with UpdateBookDto (no id) -> 204, or 404
  update(id: number, dto: UpdateBookDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/books/${id}`, dto);
  }

  // DELETE /api/books/{id} -> 204, or 404
  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/books/${id}`);
  }

  // Signal-based list read. Call this in an injection context (for
  // example a component field initializer): httpResource uses inject()
  // internally. defaultValue [] makes value() safe before the response.
  // The request still flows through the interceptors in app.config.ts.
  listResource() {
    return httpResource<BookDto[]>(() => `${this.baseUrl}/books`, {
      defaultValue: [],
    });
  }
}
