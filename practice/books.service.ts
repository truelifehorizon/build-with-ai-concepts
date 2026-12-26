// Angular practice snippet — handle loading / error+Retry / empty / success separately.
// BookDto shape from the video: Id, Title, AuthorId only.
export interface BookDto { id: number; title: string; authorId: number; }
export const booksUrl = '/api/books'; // GET list: empty = 200 [], never 404
export const bookUrl = (id: number) => `/api/books/${id}`; // GET one: missing = 404
