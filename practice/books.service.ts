// Angular practice snippet — handle loading / error+Retry / empty / success separately.
// DTO shapes from the video, camelCase exactly as the API sends them.
export interface BookDto { id: number; title: string; authorId: number; }
export interface CreateBookDto { title: string; authorId: number; }
export interface UpdateBookDto { title: string; authorId: number; }
export const booksUrl = '/api/books'; // GET list: empty = 200 [], never 404
export const bookUrl = (id: number) => `/api/books/${id}`; // GET one: missing = 404

// Security1 notes (placeholders only, no real secrets, no client secret in
// the browser): sign in with authorization code flow + PKCE (S256) through a
// maintained library such as MSAL. Request scopes openid, profile and
// api://[API_ID]/books.read (least privilege; books.write only if writing).
// Send the ACCESS token to the API as Authorization: Bearer [access token].
// Never send the ID token to the API: its audience is this app, so the API
// replies 401. A valid access token missing books.read gets 403.
// On 401, acquire a token silently once; if interaction is required,
// redirect to sign in. Never retry in a loop, and never hand-store tokens
// (refresh tokens, when used with offline_access, rotate under MSAL).
