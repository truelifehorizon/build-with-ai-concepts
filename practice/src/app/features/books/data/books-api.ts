import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BookDto, CreateBookDto } from '../models/book-dto';

// The only file that knows the address. One HTTP owner, one seam to fake.
@Injectable({ providedIn: 'root' })
export class BooksApi {
  private readonly http = inject(HttpClient);

  getBooks(): Observable<BookDto[]> {
    return this.http.get<BookDto[]>('/api/books');
  }

  getBook(id: number): Observable<BookDto> {
    return this.http.get<BookDto>(`/api/books/${id}`);
  }

  createBook(dto: CreateBookDto): Observable<BookDto> {
    return this.http.post<BookDto>('/api/books', dto);
  }
}
