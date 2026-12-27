// Library API practice snippet (.NET 11) — hand-reviewed, not compiled in CI yet.
// DotNet1: the cancellation chain starts at the controller action parameter,
// the same token flows into the repository (and from there into EF Core),
// and nothing blocks: no .Result, no .Wait(), no async void.
// Nullable: the lookup may find no book, so Book? is checked before use.
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/books")]
public class BooksController : ControllerBase
{
    private readonly IBookRepository _books;

    public BooksController(IBookRepository books) => _books = books;

    [HttpGet]
    public async Task<ActionResult<List<BookDto>>> GetAll(CancellationToken ct)
    {
        var all = await _books.GetAllAsync(ct);
        return Ok(all.Select(BookDto.From).ToList()); // empty = 200 []
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        // Same token, passed through unchanged. If the browser disconnects,
        // the await throws OperationCanceledException: let it unwind,
        // never swallow it or convert it to null.
        Book? book = await _books.GetByIdAsync(id, ct);
        if (book is null)
            return NotFound(new ProblemDetails
            {
                Title = "Book not found",
                Status = StatusCodes.Status404NotFound,
                Detail = $"No book with id {id}.",
                Instance = $"/api/books/{id}"
            }); // 404 problem details
        return Ok(BookDto.From(book)); // 200
    }

    [HttpPost]
    public async Task<ActionResult<BookDto>> Create(
        [FromBody] CreateBookDto dto, CancellationToken ct)
    {
        var book = new Book { Title = dto.Title, AuthorId = dto.AuthorId };
        await _books.AddAsync(book, ct); // repository saves; EF fills book.Id
        return CreatedAtAction(nameof(GetById),
            new { id = book.Id }, BookDto.From(book)); // 201 + Location
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id, [FromBody] UpdateBookDto dto, CancellationToken ct)
    {
        var book = new Book { Id = id, Title = dto.Title, AuthorId = dto.AuthorId };
        bool ok = await _books.UpdateAsync(book, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        bool ok = await _books.DeleteAsync(id, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }
}
