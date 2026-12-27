// book.dto.ts — canonical contract: id / title / authorId only.
// Create/update send title (required, max 200) + authorId (>= 1), no id:
// the server owns the id.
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
