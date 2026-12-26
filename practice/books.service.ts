// Angular practice snippet — hand-reviewed, not compiled in CI yet.
// DTO shapes mirror the API contract (camelCase JSON).
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface BookDto { id: number; title: string; authorId: number; }
export interface CreateBookDto { title: string; authorId: number; }
export interface UpdateBookDto { title: string; authorId: number; }

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);
  private readonly url = '/api/books';

  // List: empty library is 200 [] (empty state), never 404.
  // Handle loading / error+Retry / empty / success separately.
  getAll(): Observable<BookDto[]> {
    return this.http.get<BookDto[]>(this.url);
  }

  // Detail: missing book is 404 (not-found state, no Retry button).
  getById(id: number): Observable<BookDto> {
    return this.http.get<BookDto>(`${this.url}/${id}`);
  }

  create(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<BookDto>(this.url, dto); // 201 + Location
  }

  update(id: number, dto: UpdateBookDto): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, dto); // 204 / 404
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`); // 204 / 404
  }
}
