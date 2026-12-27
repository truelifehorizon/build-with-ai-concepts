// books-page.ts — signals hold state, streams handle timing.
// toObservable(term) into debounce/distinct/switchMap; catchError INSIDE
// switchMap so one failed search cannot kill the outer term stream;
// finalize clears loading on success, error and unsubscribe alike.
// Hand-reviewed practice snippet, not compiled in CI yet.
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import {
  takeUntilDestroyed,
  toObservable,
  toSignal,
} from '@angular/core/rxjs-interop';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  finalize,
  interval,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import type { BookDto } from './book.dto';
import { BooksService } from './books.service';

@Component({
  selector: 'app-books-page',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label>
      Search
      <input type="search" (input)="onTerm($event)" />
    </label>

    @if (loading()) {
      <p>Loading...</p>
    }

    @if (error(); as message) {
      <p>{{ message }}</p>
      <button type="button" (click)="retry()">Retry</button>
    } @else {
      @for (book of books(); track book.id) {
        <p>{{ book.title }} (author #{{ book.authorId }})</p>
      } @empty {
        @if (!loading()) {
          <p>No books yet.</p>
        }
      }
    }
  `,
})
export class BooksPage {
  private readonly booksService = inject(BooksService);
  private readonly destroyRef = inject(DestroyRef);

  readonly term = signal('');
  readonly error = signal<string | null>(null);
  readonly loading = signal(false);
  readonly now = signal(new Date());

  /** Bumped by Retry so the same term searches again. */
  private readonly refresh = signal(0);

  readonly books = toSignal(
    combineLatest([
      toObservable(this.term).pipe(debounceTime(300), distinctUntilChanged()),
      toObservable(this.refresh),
    ]).pipe(
      map(([term]) => term),
      tap(() => {
        this.loading.set(true);
        this.error.set(null);
      }),
      switchMap((term) =>
        this.booksService.searchBooks(term).pipe(
          catchError(() => {
            // Recovery value for THIS search only; the error signal keeps
            // failure separate from a genuine 200 [] empty result.
            this.error.set('Search failed.');
            return of([] as BookDto[]);
          }),
          finalize(() => this.loading.set(false)),
        ),
      ),
    ),
    { initialValue: [] as BookDto[] },
  );

  constructor() {
    // Manual subscription, modern cleanup: ends when the component dies.
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.now.set(new Date()));

    // Non-observable resource: DestroyRef.onDestroy removes the listener.
    const onResize = (): void => undefined;
    window.addEventListener('resize', onResize);
    this.destroyRef.onDestroy(() =>
      window.removeEventListener('resize', onResize),
    );
  }

  onTerm(event: Event): void {
    this.term.set((event.target as HTMLInputElement).value);
  }

  retry(): void {
    this.refresh.update((n) => n + 1);
  }
}
