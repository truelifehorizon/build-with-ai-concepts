// Angular practice snippet — hand-reviewed, not compiled in CI yet.
// providedIn: 'root' = one instance per root injector (roughly singleton).
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface BookDto {
  id: number;
  title: string;
  authorId: number;
}

@Injectable({ providedIn: 'root' })
export class BookService {
  private http = inject(HttpClient);

  getBooks(): Observable<BookDto[]> {
    return this.http.get<BookDto[]>('/api/books'); // empty list = 200 [], never 404
  }
}
