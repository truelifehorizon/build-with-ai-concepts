// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

// Canonical contract (same library as the DTOs and Controllers playlists):
// Book / BookDto = Id, Title, AuthorId. Separate Create/Update DTOs, no Id.
// IBookRepository: CancellationToken everywhere, Task<bool> Update/Delete
// (false means missing), repository owns SaveChanges. Placeholders only:
// tenant [TENANT_ID], client [CLIENT_ID], API [API_ID]. No real secrets.
//
// Security note: [Authorize] requires a valid ACCESS token (audience =
// api://[API_ID]); the ID token is rejected because its audience is the
// client. Scope check: require the books.read value in the scp claim for
// reads and books.write for writes (policy names are placeholders here).
// Missing/invalid token gives 401; valid token without scope gives 403.
public record BookDto(int Id, string Title, int AuthorId)
{
    public static BookDto From(Book book) =>
        new(book.Id, book.Title, book.AuthorId);
}

[ApiController, Route("api/books"), Authorize]
public class BooksController : ControllerBase
{
    private readonly IBookRepository _books;

    public BooksController(IBookRepository books) => _books = books;

    [HttpGet, Authorize(Policy = "books.read")]
    public async Task<ActionResult<List<BookDto>>> GetAll(CancellationToken ct)
    {
        var books = await _books.GetAllAsync(ct); // ordered by Title
        return Ok(books.Select(BookDto.From).ToList()); // 200, [] when empty
    }

    [HttpGet("{id:int}"), Authorize(Policy = "books.read")]
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        var book = await _books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(BookDto.From(book));       // 200
    }
}
