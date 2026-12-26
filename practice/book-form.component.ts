import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import {
  form,
  FormField,
  maxLength,
  min,
  required,
  submit,
  validate,
} from '@angular/forms/signals';
import { firstValueFrom } from 'rxjs';
import { BookDto, CreateBookDto, UpdateBookDto } from './book-dtos';
import { BooksService } from './books.service';

// Angular 22 Signal Forms, standalone + OnPush (zoneless app config).
// Canonical contract: Create/UpdateBookDto = { title, authorId }, no id.
// BookDto = { id, title, authorId }. Title required, max 200 characters;
// authorId at least 1. Client validation is fast feedback for the user;
// the server validates again and remains the final authority.
// Hand-reviewed against the Angular Signal Forms docs, not compiled yet.
//
// Usage: <app-book-form /> creates a book.
//        <app-book-form [book]="existingBook" /> edits that book.
// Create one component instance per book (for example per route), so
// ngOnInit prefill below is honest.
interface BookFormModel {
  title: string;
  // Clearing a number input produces null, not 0: admit it in the type.
  authorId: number | null;
}

@Component({
  selector: 'app-book-form',
  imports: [FormField, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form novalidate (submit)="onSubmit($event)">
      <label>
        Title
        <input [formField]="bookForm.title" />
      </label>
      @if (bookForm.title().touched() && bookForm.title().invalid()) {
        @for (e of bookForm.title().errors(); track e.kind) {
          <p class="error">{{ e.message }}</p>
        }
      }

      <label>
        Author ID
        <input type="number" [formField]="bookForm.authorId" />
      </label>
      @if (bookForm.authorId().touched() && bookForm.authorId().invalid()) {
        @for (e of bookForm.authorId().errors(); track e.kind) {
          <p class="error">{{ e.message }}</p>
        }
      }

      @if (generalError()) {
        <p class="error" role="alert">{{ generalError() }}</p>
      }
      @if (saved()) {
        <p class="saved" role="status">{{ saved() }}</p>
      }

      <!-- Disabled only while submitting (or when the book is gone),
           never merely for being invalid: a submit attempt must be
           able to reveal the errors. -->
      <button
        type="submit"
        [disabled]="bookForm().submitting() || gone()"
      >
        @if (bookForm().submitting()) {
          Saving…
        } @else if (book()) {
          Save changes
        } @else {
          Add book
        }
      </button>

      @if (gone()) {
        <a routerLink="/books">Back to book list</a>
      }
    </form>
  `,
})
export class BookFormComponent implements OnInit {
  private readonly books = inject(BooksService);

  // Null means create; a BookDto means edit that book.
  readonly book = input<BookDto | null>(null);

  readonly generalError = signal<string | null>(null);
  readonly saved = signal<string | null>(null);
  // True after a 404 on update: the book is gone, retry cannot succeed.
  readonly gone = signal(false);

  readonly model = signal<BookFormModel>({ title: '', authorId: null });

  readonly bookForm = form(this.model, (schemaPath) => {
    required(schemaPath.title, { message: 'Title is required.' });
    maxLength(schemaPath.title, 200, {
      message: 'Title is at most 200 characters.',
    });
    validate(schemaPath.title, ({ value }) =>
      value().length > 0 && value().trim().length === 0
        ? { kind: 'blank', message: 'Title is required.' }
        : null,
    );
    required(schemaPath.authorId, { message: 'Author ID is required.' });
    min(schemaPath.authorId, 1, {
      message: 'Author ID must be at least 1.',
    });
    validate(schemaPath.authorId, ({ value }) => {
      const authorId = value();
      return authorId !== null && !Number.isInteger(authorId)
        ? { kind: 'integer', message: 'Author ID must be a whole number.' }
        : null;
    });
  });

  ngOnInit(): void {
    const existing = this.book();
    if (existing) {
      // Prefill and clear touched/dirty in one step.
      this.bookForm().reset({
        title: existing.title,
        authorId: existing.authorId,
      });
    }
  }

  onSubmit(event: Event): void {
    event.preventDefault();
    if (this.gone()) return;
    this.generalError.set(null);
    this.saved.set(null);
    // submit() marks interactive fields touched, checks validation
    // (the action does not run while invalid), sets submitting()
    // while the action runs, and routes returned errors to fields.
    void submit(this.bookForm, {
      action: async (field) => {
        const v = field().value();
        if (v.authorId === null) {
          return [
            {
              fieldTree: this.bookForm.authorId,
              kind: 'required',
              message: 'Author ID is required.',
            },
          ];
        }
        // Exactly the canonical DTO shape: title + authorId, no id.
        const dto: CreateBookDto | UpdateBookDto = {
          title: v.title.trim(),
          authorId: v.authorId,
        };
        try {
          const existing = this.book();
          if (existing) {
            // PUT /api/books/{id} -> 204 No Content.
            await firstValueFrom(this.books.update(existing.id, dto));
            this.saved.set('Changes saved.');
            // Reset only after success: clears touched/dirty,
            // keeps the saved values on screen.
            field().reset(dto);
          } else {
            // POST /api/books -> 201 Created + BookDto.
            const created = await firstValueFrom(this.books.create(dto));
            this.saved.set(`Saved as book ${created.id}.`);
            field().reset({ title: '', authorId: null });
          }
          return;
        } catch (err) {
          // On every failure below the model is never reset,
          // so the typed input survives to be fixed or retried.
          if (err instanceof HttpErrorResponse && err.status === 400) {
            return this.mapServerFieldErrors(err);
          }
          if (
            err instanceof HttpErrorResponse &&
            err.status === 404 &&
            this.book()
          ) {
            this.gone.set(true);
            const message = 'This book no longer exists.';
            this.generalError.set(message);
            return [{ kind: 'gone', message }];
          }
          const message =
            'Could not save the book. Check your connection ' +
            'and press the button to retry.';
          this.generalError.set(message);
          return [{ kind: 'network', message }];
        }
      },
    });
  }

  // A 400 problem-details body lists messages by field, for example:
  // { "title": "Validation failed", "status": 400,
  //   "errors": { "Title": ["Title already exists."],
  //               "AuthorId": ["Author 7 does not exist."] } }
  // Keys may arrive as Title/AuthorId or title/authorId depending on
  // server JSON settings, so normalise each key before matching it.
  // Unknown keys become one general message, never a silent drop.
  private mapServerFieldErrors(err: HttpErrorResponse) {
    const errors = (err.error?.errors ?? {}) as Record<string, string[]>;
    const fields = {
      title: this.bookForm.title,
      authorid: this.bookForm.authorId,
    } as const;
    const mapped: {
      fieldTree: (typeof fields)[keyof typeof fields];
      kind: string;
      message: string;
    }[] = [];
    const unknown: string[] = [];
    for (const [key, messages] of Object.entries(errors)) {
      const fieldTree = fields[key.toLowerCase() as keyof typeof fields];
      for (const message of messages ?? []) {
        if (fieldTree) {
          mapped.push({ fieldTree, kind: 'server', message });
        } else {
          unknown.push(message);
        }
      }
    }
    if (unknown.length > 0) {
      this.generalError.set(unknown.join(' '));
    }
    if (mapped.length > 0) return mapped;
    const message =
      this.generalError() ?? 'Please check the form and try again.';
    this.generalError.set(message);
    return [{ kind: 'server', message }];
  }
}
