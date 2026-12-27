// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book/BookDto(Id, Title, AuthorId), separate
// CreateBookDto/UpdateBookDto, IBookRepository with CancellationToken
// everywhere, Task<bool> update/delete (false = missing), repository
// owns SaveChanges, AsNoTracking reads ordered by Title.
// Architecture: controller calls the repository directly, no service
// layer, one project is fine at Concepts scale. Split projects only
// when team size or change pressure demands it.
//
// Program.cs:
//   builder.Services.AddControllers();
//   builder.Services.AddDbContext<LibraryDbContext>(...);
//   builder.Services.AddScoped<IBookRepository, EfBookRepository>();
//   builder.Services.AddProblemDetails();
//   app.UseExceptionHandler(); app.UseStatusCodePages();
//   app.MapControllers();
//
//   public partial class Program { }
// The partial Program line above goes at the END of Program.cs, after
// the top-level statements, so WebApplicationFactory<Program> in the
// test project can see the Program class.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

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

public class LibraryDbContext : DbContext
{
    public LibraryDbContext(DbContextOptions<LibraryDbContext> options)
        : base(options) { }

    public DbSet<Book> Books => Set<Book>();
}

// Thin controller: route, bind, delegate, reply. No manual ModelState
// check: [ApiController] returns automatic 400 before the action runs.
// No [Authorize] here, so anonymous GET gives 200 in this app. A
// secured app (Securing APIs playlist) would give 401 instead, and
// its integration test must send a token. Assert the app you have.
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
