import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from './environment';

// Canonical DTOs: BookDto carries Id/Title/AuthorId; CreateBookDto Title/AuthorId.
export interface BookDto { id: number; title: string; authorId: number; }
export interface CreateBookDto { title: string; authorId: number; }

@Injectable({ providedIn: 'root' })
export class BooksService {
  private http = inject(HttpClient);
  // No Authorization header code here — MsalInterceptor attaches the token.
  getBooks(): Observable<BookDto[]> {
    return this.http.get<BookDto[]>(`${environment.apiBase}/books`); // empty list = 200 []
  }
  createBook(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<BookDto>(`${environment.apiBase}/books`, dto);
  }
}
