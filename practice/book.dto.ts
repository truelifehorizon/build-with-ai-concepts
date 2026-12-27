// book.dto.ts — canonical contract: id / title / authorId only.
// GET /api/books returns a JSON list of BookDto.
// Create/update send title + authorId, no id (the server owns the id).
// title required, max 200; authorId at least 1.
export interface BookDto {
  id: number;
  title: string;
  authorId: number;
}
export interface CreateBookDto {
  title: string;
  authorId: number;
}
export type UpdateBookDto = CreateBookDto;
