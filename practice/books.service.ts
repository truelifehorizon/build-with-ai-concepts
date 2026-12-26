import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api-base-url';
import { BookDto, CreateBookDto, UpdateBookDto } from './book-dtos';

// The service exposes intent; components never build URLs.
// Hand-reviewed against the Angular 22 Signal Forms / HttpClient docs,
// not compiled in CI yet.
@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  // GET /api/books/{id} -> 200 BookDto, or 404 when the book is missing.
  // Used to prefill the edit form.
  getById(id: number): Observable<BookDto> {
    return this.http.get<BookDto>(`${this.baseUrl}/books/${id}`);
  }

  // POST /api/books with CreateBookDto (title + authorId, no id)
  // -> 201 Created + BookDto, or 400 with problem-details field errors.
  create(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<BookDto>(`${this.baseUrl}/books`, dto);
  }

  // PUT /api/books/{id} with UpdateBookDto (title + authorId, no id)
  // -> 204 No Content, 400 with field errors, or 404 when gone.
  update(id: number, dto: UpdateBookDto): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/books/${id}`, dto);
  }
}
