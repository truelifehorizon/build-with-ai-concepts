// Canonical contract: BookDto carries exactly id / title / authorId.
// Create/update send title + authorId only, no id (the server owns the id).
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
