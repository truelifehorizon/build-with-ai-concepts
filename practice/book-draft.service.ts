import { Injectable, signal } from '@angular/core';

// No providedIn here on purpose: this service is provided by one
// component (providers: [BookDraftService]), so each component instance
// owns its own draft and destroying the component destroys the draft.
// Contrast BooksService, which is providedIn: 'root' and shared app-wide.
@Injectable()
export class BookDraftService {
  readonly title = signal('');
  readonly authorId = signal<number | null>(null);

  reset(): void {
    this.title.set('');
    this.authorId.set(null);
  }
}
