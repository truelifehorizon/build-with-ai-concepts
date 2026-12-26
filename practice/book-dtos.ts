// Canonical contract (same library as the DTOs and Controllers playlists).
// JSON is camelCase. BookDto carries the server-owned id; Create/Update
// DTOs carry only title and authorId, never an id.
export interface BookDto {
  id: number;
  title: string;
  authorId: number;
}

export interface CreateBookDto {
  title: string;
  authorId: number;
}

export interface UpdateBookDto {
  title: string;
  authorId: number;
}
