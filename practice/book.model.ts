// Canonical BookDto shape used across the Concepts playlists.
// DTO = Data Transfer Object: only what needs to be sent.
export interface BookDto {
  id: number;
  title: string;
  authorId: number;
}
