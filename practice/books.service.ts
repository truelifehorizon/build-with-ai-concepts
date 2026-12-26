// Angular practice snippet — handle loading / error+Retry / empty / success separately.
// DTO shapes from the video, camelCase exactly as the API sends them.
export interface BookDto { id: number; title: string; authorId: number; }
export interface CreateBookDto { title: string; authorId: number; }
export interface UpdateBookDto { title: string; authorId: number; }
export interface CheckoutItemDto { bookId: number; quantity: number; }
export interface CheckoutDto { items: CheckoutItemDto[]; }
export const booksUrl = '/api/books'; // GET list: empty = 200 [], never 404
export const bookUrl = (id: number) => `/api/books/${id}`; // GET one: missing = 404
