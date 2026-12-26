import { HttpErrorResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { BooksApi } from '../data/books-api';
import { BookDto } from '../models/book-dto';
import { BookListPage } from './book-list-page';

const BOOKS: BookDto[] = [
  { id: 1, title: 'Dune', authorId: 7 },
  { id: 2, title: 'Emma', authorId: 8 },
];

async function renderPage(fakeApi: Partial<BooksApi>) {
  await TestBed.configureTestingModule({
    imports: [BookListPage],
    providers: [
      provideZonelessChangeDetection(),
      { provide: BooksApi, useValue: fakeApi },
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(BookListPage);
  await fixture.whenStable();
  return fixture;
}

describe('BookListPage', () => {
  it('[200] renders both books from the fake service', async () => {
    const fixture = await renderPage({ getBooks: () => of(BOOKS) });
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Dune');
    expect(text).toContain('Emma');
  });

  it('[200 empty] shows No books yet, not an error', async () => {
    const fixture = await renderPage({ getBooks: () => of([]) });
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('No books yet.');
    expect(text).not.toContain('Retry');
  });

  it('[error] shows message + Retry, and Retry reloads', async () => {
    const getBooks = vi
      .fn()
      .mockReturnValueOnce(
        throwError(
          () => new HttpErrorResponse({ status: 500, statusText: 'Server Error' }),
        ),
      )
      .mockReturnValueOnce(of(BOOKS));
    const fixture = await renderPage({ getBooks });
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Could not load books.');

    const retry = [...el.querySelectorAll('button')].find(
      (b) => b.textContent?.trim() === 'Retry',
    );
    expect(retry).toBeTruthy();
    retry!.click();
    await fixture.whenStable();
    expect(el.textContent).toContain('Dune');
    expect(el.textContent).toContain('Emma');
  });
});
