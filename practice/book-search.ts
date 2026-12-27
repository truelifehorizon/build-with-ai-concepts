// book-search.ts — the search pattern from RxJS 2.
// Angular 22 standalone, inject(), async pipe subscribes (no manual
// subscription to leak; if you subscribe manually, use takeUntilDestroyed).
//
// Blank rule (stated once, used everywhere): a blank term loads the full
// catalogue with GET /api/books and no title parameter. An empty result
// list is 200 [] — a friendly empty state, never 404, no Retry button.
// Only a real request failure shows the error state with Retry.
import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import {
  Observable, Subject, catchError, debounceTime, distinctUntilChanged,
  map, merge, of, startWith, switchMap,
} from 'rxjs';
import type { BookDto } from './book.dto';

export type SearchState =
  | { kind: 'loading' }
  | { kind: 'results'; books: BookDto[] }
  | { kind: 'empty'; term: string }
  | { kind: 'error'; message: string };

const loadingState: SearchState = { kind: 'loading' };
const errorState: SearchState = {
  kind: 'error',
  message: 'Search failed. Check your connection and try again.',
};

function toState(books: BookDto[], term: string): SearchState {
  return books.length > 0
    ? { kind: 'results', books }
    : { kind: 'empty', term };
}

@Component({
  selector: 'app-book-search',
  standalone: true,
  imports: [AsyncPipe, ReactiveFormsModule],
  template: `
    <label>
      Search books
      <input type="search" [formControl]="search"
        placeholder="Type a title, e.g. dune" />
    </label>

    @if (state$ | async; as state) {
      @switch (state.kind) {
        @case ('loading') {
          <p role="status">Searching…</p>
        }
        @case ('results') {
          <ul>
            @for (book of state.books; track book.id) {
              <li>{{ book.title }} — Author #{{ book.authorId }}</li>
            }
          </ul>
        }
        @case ('empty') {
          @if (state.term) {
            <p>No books match "{{ state.term }}".</p>
          } @else {
            <p>No books yet.</p>
          }
        }
        @case ('error') {
          <p role="alert">{{ state.message }}</p>
          <button type="button" (click)="retry()">Retry</button>
        }
      }
    }
  `,
})
export class BookSearch {
  readonly search = new FormControl('', { nonNullable: true });
  private readonly http = inject(HttpClient);
  private readonly retry$ = new Subject<void>();

  // Clean, settle, compare: trim first, debounce second, distinct third.
  private readonly terms$ = this.search.valueChanges.pipe(
    startWith(''),
    map((term) => term.trim()),
    debounceTime(300),
    distinctUntilChanged(),
  );

  // Retry merges in AFTER distinctUntilChanged, so the same term can be
  // repeated on purpose. switchMap cancels the previous request whenever
  // a new term arrives, so a slow old response cannot overwrite new
  // results. If a second place renders state$, share it once with
  // shareReplay({ bufferSize: 1, refCount: true }) — and beware replaying
  // a stale result to a late subscriber.
  readonly state$: Observable<SearchState> = merge(
    this.terms$,
    this.retry$.pipe(map(() => this.search.value.trim())),
  ).pipe(switchMap((term) => this.load(term)));

  retry(): void {
    this.retry$.next();
  }

  private load(term: string): Observable<SearchState> {
    const request$ = term
      ? this.http.get<BookDto[]>('/api/books', { params: { title: term } })
      : this.http.get<BookDto[]>('/api/books');
    // catchError INSIDE switchMap: a failure becomes one error state and
    // the outer stream keeps listening for the next term. Outside, the
    // first failure would terminate state$ forever.
    return request$.pipe(
      map((books) => toState(books, term)),
      catchError(() => of(errorState)),
      startWith(loadingState),
    );
  }
}
