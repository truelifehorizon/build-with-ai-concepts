// books.spec.ts — marble-lite with a fake subject, plus
// HttpTestingController for the service layer. No real time, no server.
// Hand-reviewed practice snippet, not compiled in CI yet.
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Subject } from 'rxjs';
import type { BookDto } from './book.dto';
import { BooksPage } from './books-page';
import { BooksService } from './books.service';

const dune: BookDto = { id: 1, title: 'Dune', authorId: 7 };
const emma: BookDto = { id: 2, title: 'Emma', authorId: 3 };

describe('BooksPage stream endings', () => {
  it('renders books, then error state with loading cleared', fakeAsync(() => {
    const results = new Subject<BookDto[]>();
    TestBed.configureTestingModule({
      imports: [BooksPage],
      providers: [
        { provide: BooksService, useValue: { searchBooks: () => results } },
      ],
    });
    const fixture = TestBed.createComponent(BooksPage);
    fixture.detectChanges();
    tick(300); // debounce

    results.next([dune, emma]);
    expect(fixture.componentInstance.books()).toEqual([dune, emma]);
    expect(fixture.componentInstance.loading()).toBe(false);

    // A fresh search that fails: error signal set, loading cleared,
    // and the outer term stream is still alive for the next term.
    fixture.componentInstance.retry();
    fixture.detectChanges();
    results.error(new Error('500'));
    expect(fixture.componentInstance.error()).toBeTruthy();
    expect(fixture.componentInstance.loading()).toBe(false);
  }));
});

describe('BooksService HTTP layer', () => {
  let service: BooksService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BooksService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('flushes a canned 200 list (empty would be 200 [], never 404)', () => {
    let seen: BookDto[] | undefined;
    service.getBooks().subscribe((books) => (seen = books));
    httpMock.expectOne('/api/books').flush([dune, emma]);
    expect(seen).toEqual([dune, emma]);
  });

  it('does not retry a 404 detail', () => {
    let failed = false;
    service.getBook(99).subscribe({ error: () => (failed = true) });
    httpMock
      .expectOne('/api/books/99')
      .flush('not found', { status: 404, statusText: 'Not Found' });
    expect(failed).toBe(true);
    httpMock.expectNone('/api/books/99'); // no second attempt
  });
});
