import { HttpErrorResponse } from '@angular/common/http';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { BooksApi } from '../data/books-api';
import { BookDetailPage } from './book-detail-page';

async function renderDetail(fakeApi: Partial<BooksApi>) {
  await TestBed.configureTestingModule({
    imports: [BookDetailPage],
    providers: [
      provideZonelessChangeDetection(),
      { provide: BooksApi, useValue: fakeApi },
      {
        provide: ActivatedRoute,
        useValue: { snapshot: { paramMap: convertToParamMap({ id: '999' }) } },
      },
    ],
  }).compileComponents();
  const fixture = TestBed.createComponent(BookDetailPage);
  await fixture.whenStable();
  return fixture;
}

describe('BookDetailPage', () => {
  it('[404] shows Book not found with NO Retry', async () => {
    const fixture = await renderDetail({
      getBook: () =>
        throwError(
          () => new HttpErrorResponse({ status: 404, statusText: 'Not Found' }),
        ),
    });
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Book not found.');
    expect(text).not.toContain('Retry');
  });

  it('[200] renders the book', async () => {
    const fixture = await renderDetail({
      getBook: () => of({ id: 999, title: 'Dune', authorId: 7 }),
    });
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Dune');
    expect(text).toContain('Author ID 7');
  });
});
