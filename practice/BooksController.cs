// Library API practice snippet (.NET 11) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book/BookDto carry Id, Title, AuthorId; separate
// CreateBookDto/UpdateBookDto (Title required, max 200; AuthorId at least 1;
// no Id); IBookRepository with CancellationToken everywhere, Task<bool>
// update/delete (false means missing), repository owns SaveChanges,
// AsNoTracking reads ordered by Title. Empty list is 200 [], never 404.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public int AuthorId { get; set; }
}

public record BookDto(int Id, string Title, int AuthorId);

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

public class LibraryDbContext(DbContextOptions<LibraryDbContext> options)
    : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
}

public interface IBookRepository
{
    Task<IReadOnlyList<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default); // false = missing
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);     // false = missing
}

public class EfBookRepository(LibraryDbContext db) : IBookRepository
{
    public async Task<IReadOnlyList<Book>> GetAllAsync(CancellationToken ct = default) =>
        await db.Books.AsNoTracking().OrderBy(b => b.Title).ToListAsync(ct);

    public async Task<Book?> GetByIdAsync(int id, CancellationToken ct = default) =>
        await db.Books.AsNoTracking().FirstOrDefaultAsync(b => b.Id == id, ct);

    public async Task AddAsync(Book book, CancellationToken ct = default)
    {
        await db.Books.AddAsync(book, ct);
        await db.SaveChangesAsync(ct); // repository owns SaveChanges
    }

    public async Task<bool> UpdateAsync(Book book, CancellationToken ct = default)
    {
        var existing = await db.Books.FirstOrDefaultAsync(b => b.Id == book.Id, ct);
        if (existing is null) return false;
        existing.Title = book.Title;
        existing.AuthorId = book.AuthorId;
        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<bool> DeleteAsync(int id, CancellationToken ct = default)
    {
        var existing = await db.Books.FirstOrDefaultAsync(b => b.Id == id, ct);
        if (existing is null) return false;
        db.Books.Remove(existing);
        await db.SaveChangesAsync(ct);
        return true;
    }
}

// Expected failures return deliberately from here (404 below, automatic
// 400 from [ApiController] validation). Unexpected failures are NOT caught
// here — they bubble to GlobalExceptionHandler (see ErrorHandling.cs).
// Structured logging: message templates with named properties, values as
// arguments, never string interpolation, never secrets or personal data.
[ApiController, Route("api/books")]
public class BooksController(
    IBookRepository books,
    ILogger<BooksController> log) : ControllerBase
{
    private static BookDto Map(Book b) => new(b.Id, b.Title, b.AuthorId);

    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<BookDto>>> GetAll(CancellationToken ct)
    {
        var all = await books.GetAllAsync(ct);
        return Ok(all.Select(Map).ToList()); // empty list is 200 [], never 404
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        var book = await books.GetByIdAsync(id, ct);
        if (book is null)
        {
            // Expected outcome: Information at most, never Error.
            // {BookId} is a searchable property, not baked-in text.
            log.LogInformation("Book {BookId} not found", id);
            // This Problem call produces exactly the problem details
            // JSON shown in the video (CustomizeProblemDetails adds
            // instance and the traceId extension centrally).
            return Problem(statusCode: 404,
                title: "Book not found",
                detail: $"No book with id {id}.");
        }
        return Ok(Map(book));                // 200
    }

    [HttpPost]
    public async Task<ActionResult<BookDto>> Create(CreateBookDto input, CancellationToken ct)
    {
        var book = new Book { Title = input.Title, AuthorId = input.AuthorId };
        await books.AddAsync(book, ct);
        return CreatedAtAction(nameof(GetById), new { id = book.Id }, Map(book)); // 201
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, UpdateBookDto input, CancellationToken ct)
    {
        var ok = await books.UpdateAsync(
            new Book { Id = id, Title = input.Title, AuthorId = input.AuthorId }, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var ok = await books.DeleteAsync(id, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }
}
