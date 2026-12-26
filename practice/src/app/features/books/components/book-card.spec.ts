import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { BookDto } from '../models/book-dto';
import { BookCard } from './book-card';

describe('BookCard', () => {
  it('renders the input and emits it on click', async () => {
    await TestBed.configureTestingModule({
      imports: [BookCard],
      providers: [provideZonelessChangeDetection()],
    }).compileComponents();

    const fixture = TestBed.createComponent(BookCard);
    fixture.componentRef.setInput('book', {
      id: 1,
      title: 'Dune',
      authorId: 7,
    } satisfies BookDto);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Dune');
    expect(el.textContent).toContain('Author ID 7');

    let emitted: BookDto | undefined;
    fixture.componentInstance.selected.subscribe((b) => (emitted = b));
    el.querySelector('button')!.click();
    expect(emitted?.title).toBe('Dune');
    expect(emitted?.authorId).toBe(7);
  });
});
