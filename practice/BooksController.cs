// Library API practice snippet (.NET 11) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book/BookDto(Id, Title, AuthorId); five IBookRepository
// methods, CancellationToken everywhere, Task<bool> update/delete (false =
// missing), no SaveChangesAsync on the interface (repository owns saving).
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int AuthorId { get; set; }
}

// DTO = Data Transfer Object: only what needs to be sent or received.
public record BookDto(int Id, string Title, int AuthorId);

public interface IBookQueries
{
    Task<IReadOnlyList<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
}

public interface IBookCommands
{
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}

public interface IBookRepository : IBookQueries, IBookCommands
{
}

public class LibraryDbContext(DbContextOptions<LibraryDbContext> options)
    : DbContext(options)
{
    public DbSet<Book> Books => Set<Book>();
}

public class EfBookRepository(LibraryDbContext db) : IBookRepository
{
    public virtual async Task<IReadOnlyList<Book>> GetAllAsync(
        CancellationToken ct = default) =>
        await db.Books.AsNoTracking()
            .OrderBy(b => b.Title).ToListAsync(ct);

    public virtual async Task<Book?> GetByIdAsync(int id,
        CancellationToken ct = default) =>
        await db.Books.AsNoTracking()
            .FirstOrDefaultAsync(b => b.Id == id, ct);

    public virtual async Task AddAsync(Book book,
        CancellationToken ct = default)
    {
        await db.Books.AddAsync(book, ct);
        await db.SaveChangesAsync(ct); // repository-internal saving
    }

    public virtual async Task<bool> UpdateAsync(Book book,
        CancellationToken ct = default)
    {
        var existing = await db.Books
            .FirstOrDefaultAsync(b => b.Id == book.Id, ct);
        if (existing is null) return false;
        existing.Title = book.Title;
        existing.AuthorId = book.AuthorId;
        await db.SaveChangesAsync(ct);
        return true;
    }

    public virtual async Task<bool> DeleteAsync(int id,
        CancellationToken ct = default)
    {
        var existing = await db.Books
            .FirstOrDefaultAsync(b => b.Id == id, ct);
        if (existing is null) return false;
        db.Books.Remove(existing);
        await db.SaveChangesAsync(ct);
        return true;
    }
}

// Honest fake: same contract as EF Core (null/false for missing, ordered reads).
public class FakeBookRepository : IBookRepository
{
    private readonly List<Book> _books = new();

    public Task<IReadOnlyList<Book>> GetAllAsync(
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        IReadOnlyList<Book> books =
            _books.OrderBy(b => b.Title).ToList();
        return Task.FromResult(books);
    }

    public Task<Book?> GetByIdAsync(int id,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        return Task.FromResult(
            _books.FirstOrDefault(b => b.Id == id)); // null if missing
    }

    public Task AddAsync(Book book, CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        _books.Add(book);
        return Task.CompletedTask;
    }

    public Task<bool> UpdateAsync(Book book,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var existing = _books.FirstOrDefault(b => b.Id == book.Id);
        if (existing is null) return Task.FromResult(false);
        existing.Title = book.Title;
        existing.AuthorId = book.AuthorId;
        return Task.FromResult(true);
    }

    public Task<bool> DeleteAsync(int id,
        CancellationToken ct = default)
    {
        ct.ThrowIfCancellationRequested();
        var existing = _books.FirstOrDefault(b => b.Id == id);
        if (existing is null) return Task.FromResult(false);
        _books.Remove(existing);
        return Task.FromResult(true);
    }
}

[ApiController, Route("api/books")]
public class BooksController(IBookRepository books) : ControllerBase
{
    [HttpGet("{id}")]
    public async Task<ActionResult<BookDto>> GetById(
        int id, CancellationToken ct)
    {
        var book = await books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(new BookDto(book.Id, book.Title, book.AuthorId)); // 200
    }
}

// Program.cs registration (dependency injection supplies the implementation):
// builder.Services.AddScoped<IBookRepository, EfBookRepository>();
