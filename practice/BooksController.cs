// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// DTO 1: the entity never leaves the API. DTOs in, DTOs out.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

// Entity (storage shape — never leaves the API)
public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int AuthorId { get; set; }
    public decimal Price { get; set; }          // server-side in this example
    public decimal CostPrice { get; set; }      // entity-only
    public string InternalNotes { get; set; } = string.Empty; // entity-only
    public int CreatedByUserId { get; set; }    // entity-only
    public List<Loan> Loans { get; set; } = []; // navigation, entity-only
}

public class Loan
{
    public int Id { get; set; }
    public int BookId { get; set; }
    public int MemberId { get; set; }
}

// Output DTO (contract shape): Id, Title, AuthorId only.
// GET /api/books/42 gives 200 plus exactly:
// { "id": 42, "title": "Dune", "authorId": 7 }
public record BookDto(int Id, string Title, int AuthorId)
{
    public static BookDto From(Book book) =>
        new(book.Id, book.Title, book.AuthorId);
}

// Input DTOs: separate Create and Update types, no Id.
// Extra JSON fields (id, costPrice, createdByUserId) have nowhere
// to bind and are ignored by default binding.
public class CreateBookDto
{
    [Required, StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int AuthorId { get; set; }
}

public class UpdateBookDto
{
    [Required, StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [Range(1, int.MaxValue)]
    public int AuthorId { get; set; }
}

// Checkout input: ids and quantities only, no price field.
// Server loads Price and computes the total (19.99 x 2 = 39.98);
// unknown bookId gives 400 naming that bookId.
public class CheckoutItemDto
{
    [Range(1, int.MaxValue)]
    public int BookId { get; set; }

    [Range(1, int.MaxValue)]
    public int Quantity { get; set; }
}

public class CheckoutDto
{
    [Required]
    public List<CheckoutItemDto> Items { get; set; } = [];
}

// Repository contract (taught in the Repository playlist):
// CancellationToken everywhere, Task<bool> update/delete
// (false means missing), no SaveChangesAsync on the interface,
// repository owns SaveChanges, AsNoTracking reads ordered by Title.
public interface IBookRepository
{
    Task<IReadOnlyList<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}

// Controller: DTOs in, DTOs out, CancellationToken passed,
// never SaveChanges in the controller. [ApiController] makes
// validation automatic: invalid input gives 400 problem details
// (title, status, errors) before the action runs.
[ApiController, Route("api/books")]
public class BooksController(IBookRepository books) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<BookDto>>> GetAll(CancellationToken ct)
    {
        var all = await books.GetAllAsync(ct);
        return Ok(all.Select(BookDto.From).ToList()); // empty list: 200 []
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<BookDto>> GetById(
        int id, CancellationToken ct)
    {
        var book = await books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(BookDto.From(book)); // 200
    }

    [HttpPost]
    public async Task<ActionResult<BookDto>> Create(
        CreateBookDto input, CancellationToken ct)
    {
        var book = new Book { Title = input.Title, AuthorId = input.AuthorId };
        await books.AddAsync(book, ct);
        var dto = BookDto.From(book);
        return CreatedAtAction(nameof(GetById), new { id = dto.Id }, dto); // 201
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id, UpdateBookDto input, CancellationToken ct)
    {
        var book = await books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        book.Title = input.Title;
        book.AuthorId = input.AuthorId;
        var updated = await books.UpdateAsync(book, ct);
        return updated ? NoContent() : NotFound(); // 204 or 404
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var deleted = await books.DeleteAsync(id, ct);
        return deleted ? NoContent() : NotFound(); // 204 or 404
    }
}
