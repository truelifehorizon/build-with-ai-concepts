// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book/BookDto(Id, Title, AuthorId); IBookRepository has
// five methods, each taking CancellationToken ct = default; Update/Delete
// return Task<bool> (false = missing); no SaveChangesAsync on the interface —
// the repository owns saving internally.
using Microsoft.AspNetCore.Mvc;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int AuthorId { get; set; }
}

public record BookDto(int Id, string Title, int AuthorId);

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
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        var book = await books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(new BookDto(book.Id, book.Title, book.AuthorId)); // 200
    }
}
