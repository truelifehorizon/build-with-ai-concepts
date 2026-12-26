// Canonical DTOs: only what needs to be sent or received.
export interface BookDto {
  id: number;
  title: string;
  authorId: number;
}

export interface CreateBookDto {
  title: string;
  authorId: number;
}
