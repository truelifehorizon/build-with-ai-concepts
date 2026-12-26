// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book entity (Id, Title, AuthorId + entity-only Price,
// CostPrice, InternalNotes, CreatedByUserId, Loans). DTOs in/out only.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public int AuthorId { get; set; }
    // Entity-only, never in a DTO:
    public decimal Price { get; set; }
    public decimal CostPrice { get; set; }
    public string? InternalNotes { get; set; }
    public int CreatedByUserId { get; set; }
    public List<Loan> Loans { get; set; } = new();
}
public class Loan { public int Id { get; set; } public int BookId { get; set; } }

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

// Repository contract (Repository playlist): repository owns SaveChanges,
// reads use AsNoTracking ordered by Title, Task<bool> false means missing.
public interface IBookRepository
{
    Task<List<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}

[ApiController, Route("api/books")]
public class BooksController(IBookRepository books) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<BookDto>>> GetAll(CancellationToken ct)
    {
        var all = await books.GetAllAsync(ct);
        return Ok(all.Select(BookDto.From).ToList()); // empty list = 200 []
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        var book = await books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(BookDto.From(book)); // 200, no internal fields
    }

    [HttpPost]
    public async Task<ActionResult<BookDto>> Create(
        CreateBookDto dto, CancellationToken ct)
    {
        // Every DTO field copied; AddAsync saves internally and EF Core
        // populates book.Id after the save. Invalid DTO = automatic 400.
        var book = new Book { Title = dto.Title, AuthorId = dto.AuthorId };
        await books.AddAsync(book, ct);
        return CreatedAtAction(nameof(GetById),
            new { id = book.Id }, BookDto.From(book)); // 201 + Location
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, UpdateBookDto dto, CancellationToken ct)
    {
        var book = new Book { Id = id, Title = dto.Title, AuthorId = dto.AuthorId };
        bool ok = await books.UpdateAsync(book, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        bool ok = await books.DeleteAsync(id, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }
}

// Projection snippet (data-access layer, e.g. inside the repository):
// map inside the query so only DTO columns are selected.
//   var books = await db.Books
//       .AsNoTracking()
//       .OrderBy(b => b.Title)
//       .Select(b => new BookDto(b.Id, b.Title, b.AuthorId))
//       .ToListAsync(ct);
// SQL shape only: SELECT Id, Title, AuthorId FROM Books ORDER BY Title
// (real generated SQL may alias columns differently).
// Repository UpdateAsync loads the tracked book and copies Title and
// AuthorId only — never Id, never CostPrice — then saves internally.
