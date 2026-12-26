// Canonical contract: Book / BookDto = Id, Title, AuthorId.
// Create/Update DTOs carry Title + AuthorId, no Id.
// IBookRepository: CancellationToken everywhere, Task<bool> Update/Delete
// (false means missing), repository owns SaveChanges, reads ordered by Title.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

public class Book
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public int AuthorId { get; set; }
}

public record BookDto(int Id, string Title, int AuthorId)
{
    public static BookDto From(Book book) =>
        new(book.Id, book.Title, book.AuthorId);
}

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

public interface IBookRepository
{
    Task<List<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}

[ApiController, Route("api/books")]
public class BooksController : ControllerBase
{
    private readonly IBookRepository _books;

    public BooksController(IBookRepository books)
    {
        _books = books;
    }

    [Authorize(Policy = "books.read")]
    [HttpGet]
    public async Task<ActionResult<List<BookDto>>> GetAll(
        CancellationToken ct = default)
    {
        var books = await _books.GetAllAsync(ct); // ordered by Title
        return Ok(books.Select(BookDto.From).ToList()); // 200, even []
    }

    [Authorize(Policy = "books.read")]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookDto>> GetById(
        int id, CancellationToken ct)
    {
        var book = await _books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(BookDto.From(book));       // 200
    }
}
