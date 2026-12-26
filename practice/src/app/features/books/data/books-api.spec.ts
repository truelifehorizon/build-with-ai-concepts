import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BookDto } from '../models/book-dto';
import { BooksApi } from './books-api';

describe('BooksApi', () => {
  let api: BooksApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(BooksApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('GETs /api/books and returns canonical BookDto[]', () => {
    let result: BookDto[] = [];
    api.getBooks().subscribe((b) => (result = b));

    const req = http.expectOne('/api/books');
    expect(req.request.method).toBe('GET');
    req.flush([
      { id: 1, title: 'Dune', authorId: 7 },
      { id: 2, title: 'Emma', authorId: 8 },
    ]);
    expect(result.map((b) => b.title)).toEqual(['Dune', 'Emma']);
    expect(result[0].authorId).toBe(7);
  });

  it('POSTs exactly the CreateBookDto body', () => {
    let created: BookDto | undefined;
    api.createBook({ title: 'Emma', authorId: 8 }).subscribe((b) => (created = b));

    const req = http.expectOne('/api/books');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ title: 'Emma', authorId: 8 });
    req.flush(
      { id: 2, title: 'Emma', authorId: 8 },
      { status: 201, statusText: 'Created' },
    );
    expect(created?.id).toBe(2);
  });

  it('surfaces a 500 to the subscriber', () => {
    let failed = false;
    api.getBooks().subscribe({ error: () => (failed = true) });

    http
      .expectOne('/api/books')
      .flush('boom', { status: 500, statusText: 'Server Error' });
    expect(failed).toBe(true);
  });
});
