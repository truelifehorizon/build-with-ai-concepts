// books.service.ts — HTTP streams; retry reads only, capped, inspected.
// Hand-reviewed practice snippet, not compiled in CI yet.
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, retry, throwError, timer } from 'rxjs';
import type { BookDto, CreateBookDto, UpdateBookDto } from './book.dto';

@Injectable({ providedIn: 'root' })
export class BooksService {
  private readonly http = inject(HttpClient);

  /** GET list. An empty catalogue is 200 [] success, never 404. */
  getBooks(): Observable<BookDto[]> {
    return this.http.get<BookDto[]>('/api/books').pipe(
      retry({
        count: 2,
        delay: (error, retryCount) =>
          isRetryable(error)
            ? timer(500 * 2 ** (retryCount - 1)) // 500 ms, then 1000 ms
            : throwError(() => error),
      }),
    );
  }

  searchBooks(term: string): Observable<BookDto[]> {
    const params = new HttpParams().set('search', term);
    return this.http.get<BookDto[]>('/api/books', { params });
  }

  /** GET detail. A missing id is 404: never retried, no Retry button. */
  getBook(id: number): Observable<BookDto> {
    return this.http.get<BookDto>(`/api/books/${id}`);
  }

  /** POST create. Never blindly retried: a lost response would duplicate. */
  createBook(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<BookDto>('/api/books', dto);
  }

  updateBook(id: number, dto: UpdateBookDto): Observable<BookDto> {
    return this.http.put<BookDto>(`/api/books/${id}`, dto);
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`/api/books/${id}`);
  }
}

/** The server already answered clearly: do not ask again louder.
 *  401 means sign in once; 403 means no permission. Never a retry loop. */
function isRetryable(error: unknown): boolean {
  return (
    !(error instanceof HttpErrorResponse) ||
    ![400, 401, 403, 404].includes(error.status)
  );
}
