// book-search.service.ts — private BehaviorSubject, asObservable out.
// A late subscriber immediately receives the current term.
import { Injectable } from '@angular/core';
import { BehaviorSubject, type Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class BookSearchService {
  private readonly term = new BehaviorSubject<string>('');
  readonly searchTerm$: Observable<string> =
    this.term.asObservable();

  setSearchTerm(term: string): void {
    this.term.next(term);
  }

  currentSearchTerm(): string {
    return this.term.value;
  }
}
