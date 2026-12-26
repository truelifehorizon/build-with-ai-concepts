// Angular practice snippet — small service, injected only where used.
// Handle loading / error+Retry / empty / success separately.
// Detail page: 404 is its own not-found state (no retry).
// List page: empty = 200 [], never 404.
export interface BookDto { id: number; title: string; authorId: number; }
export const booksUrl = '/api/books';
