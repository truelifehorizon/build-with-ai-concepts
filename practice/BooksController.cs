// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// SOLID 1: Single Responsibility (controller owns HTTP only) and
// Open/Closed (IFinePolicy: new category = new class + registration).
using Microsoft.AspNetCore.Mvc;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int AuthorId { get; set; }
}

public record BookDto(int Id, string Title, int AuthorId);

// Contract taught in the Repository playlist: CancellationToken
// everywhere, Task<bool> update/delete, no SaveChangesAsync here,
// repository saves internally, AsNoTracking reads ordered by Title.
public interface IBookRepository
{
    Task<IReadOnlyList<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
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

// Open/Closed: one fine policy class per category.
public enum BookCategory { Standard, Children, Reference }

public interface IFinePolicy
{
    BookCategory Category { get; }
    decimal Calculate(int daysLate);
}

public class StandardFinePolicy : IFinePolicy
{
    public BookCategory Category => BookCategory.Standard;
    public decimal Calculate(int daysLate) =>
        Math.Max(daysLate, 0) * 0.50m;
}

public class ChildrenFinePolicy : IFinePolicy
{
    public BookCategory Category => BookCategory.Children;
    public decimal Calculate(int daysLate) =>
        Math.Max(daysLate, 0) * 0.10m;
}

// Added later as a NEW class — zero edits above or in FineCalculator.
public class ReferenceFinePolicy : IFinePolicy
{
    public BookCategory Category => BookCategory.Reference;
    public decimal Calculate(int daysLate) =>
        Math.Max(daysLate, 0) * 1.00m;
}

public class FineCalculator(IEnumerable<IFinePolicy> policies)
{
    public decimal Calculate(BookCategory category, int daysLate)
    {
        var policy = policies.FirstOrDefault(p => p.Category == category)
            ?? throw new InvalidOperationException(
                $"No fine policy for {category}.");
        return policy.Calculate(daysLate);
    }
}

// Program.cs — DI registrations:
// builder.Services.AddScoped<IFinePolicy, StandardFinePolicy>();
// builder.Services.AddScoped<IFinePolicy, ChildrenFinePolicy>();
// builder.Services.AddScoped<IFinePolicy, ReferenceFinePolicy>();
