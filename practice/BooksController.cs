// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book/BookDto(Id, Title, AuthorId), separate
// CreateBookDto/UpdateBookDto, IBookRepository with CancellationToken
// everywhere, Task<bool> update/delete (false = missing), repository
// owns SaveChanges, AsNoTracking reads ordered by Title.
//
// Program.cs registration (options bound, validated, consumed below):
//   builder.Services.AddControllers();
//   builder.Services.AddScoped<IBookRepository, EfBookRepository>();
//   builder.Services.AddOptions<LibraryOptions>()
//       .Bind(builder.Configuration.GetSection(LibraryOptions.SectionName))
//       .ValidateDataAnnotations()
//       .ValidateOnStart();   // PageSize 500 refuses to start
//   builder.Services.AddProblemDetails();
//   app.UseExceptionHandler(); app.UseStatusCodePages();
//   app.MapControllers();
//
// appsettings.json:  { "Library": { "PageSize": 20 } }
// Override without code:  Library__PageSize=50
// Secrets never live in appsettings: user secrets locally, vault in prod.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public int AuthorId { get; set; }
    public decimal CostPrice { get; set; } // entity-only, never sent
}

public record BookDto(int Id, string Title, int AuthorId)
{
    public static BookDto From(Book book) =>
        new(book.Id, book.Title, book.AuthorId);
}

// DataAnnotations: the complete canonical rules. [ApiController] runs
// them before the action and returns an automatic 400
// ValidationProblemDetails body (type, title, status, errors keyed by
// field, traceId). No manual ModelState check in the action: with
// [ApiController] that branch is dead code, it can never run.
public class CreateBookDto
{
    [Required, StringLength(200)]
    public string Title { get; set; } = "";
    [Range(1, int.MaxValue)]
    public int AuthorId { get; set; }
}

public class UpdateBookDto
{
    [Required, StringLength(200)]
    public string Title { get; set; } = "";
    [Range(1, int.MaxValue)]
    public int AuthorId { get; set; }
}

public interface IBookRepository
{
    Task<List<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}

// Options pattern: strongly typed settings, validated on start.
// IOptionsSnapshot is scoped (fresh per request, ideal in controllers);
// IOptions is a singleton read once; IOptionsMonitor is a singleton
// exposing CurrentValue plus change notices for background services.
// Never inject IOptionsSnapshot into a singleton.
public class LibraryOptions
{
    public const string SectionName = "Library";
    [Range(1, 100)]
    public int PageSize { get; set; } = 20;
}

[ApiController]
[Route("api/books")]
public class BooksController : ControllerBase
{
    private readonly IBookRepository _books;
    private readonly IOptionsSnapshot<LibraryOptions> _options;

    public BooksController(
        IBookRepository books,
        IOptionsSnapshot<LibraryOptions> options)
    {
        _books = books;
        _options = options;
    }

    [HttpGet]
    public async Task<ActionResult<List<BookDto>>> GetAll(CancellationToken ct)
    {
        var all = await _books.GetAllAsync(ct); // ordered by Title
        // Options consumed: PageSize decides the page length.
        // (Paging after fetch is fine at this scale; query-level
        // paging belongs in the repository query.)
        var page = all.Take(_options.Value.PageSize);
        return Ok(page.Select(BookDto.From).ToList()); // empty = 200 []
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        var book = await _books.GetByIdAsync(id, ct);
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
        // DTO is known valid here: invalid input already returned the
        // automatic 400 before this action ran.
        var book = new Book { Title = dto.Title, AuthorId = dto.AuthorId };
        await _books.AddAsync(book, ct); // saves; EF fills book.Id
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
