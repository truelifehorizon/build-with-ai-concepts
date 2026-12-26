// Angular practice snippet — typed DTO contract, HttpClient kept simple.
// JSON is camelCase (id, title, authorId); C# is PascalCase (Id, Title, AuthorId).
import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

export interface Book {
  id: number;
  title: string;
  authorId: number;
}

export interface CreateBook {
  title: string;
  authorId: number;
}

@Injectable({ providedIn: 'root' })
export class BooksService {
  private http = inject(HttpClient);
  private url = '/api/books';

  getBooks(): Observable<Book[]> {
    return this.http.get<Book[]>(this.url); // empty list = 200 []
  }

  createBook(input: CreateBook): Observable<Book> {
    return this.http.post<Book>(this.url, input); // 201 + saved Book
  }

  updateBook(id: number, input: CreateBook): Observable<void> {
    return this.http.put<void>(`${this.url}/${id}`, input); // 204, no body
  }

  deleteBook(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`); // 204 / 404
  }
}
