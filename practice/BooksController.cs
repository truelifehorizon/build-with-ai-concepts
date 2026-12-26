// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// Canonical contract: Book/BookDto(Id, Title, AuthorId), separate
// CreateBookDto/UpdateBookDto (no Id), IBookRepository with
// CancellationToken everywhere, Task<bool> update/delete (false =
// missing), repository owns SaveChanges, AsNoTracking reads ordered
// by Title. Security: GETs need BooksRead (scp books.read), writes
// need BooksWrite (scp books.write); see Program.cs for the policies
// and the fallback policy. Plain [Authorize] alone checks no scope.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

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

[ApiController]
[Route("api/books")]
public class BooksController : ControllerBase
{
    private readonly IBookRepository _books;

    public BooksController(IBookRepository books) => _books = books;

    [Authorize(Policy = "BooksRead")]
    [HttpGet]
    public async Task<ActionResult<List<BookDto>>> GetAll(CancellationToken ct)
    {
        var all = await _books.GetAllAsync(ct);
        return Ok(all.Select(BookDto.From).ToList()); // empty = 200 []
    }

    [Authorize(Policy = "BooksRead")]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookDto>> GetById(int id, CancellationToken ct)
    {
        var book = await _books.GetByIdAsync(id, ct);
        if (book is null) return NotFound(); // 404
        return Ok(BookDto.From(book));       // 200
    }

    [Authorize(Policy = "BooksWrite")]
    [HttpPost]
    public async Task<ActionResult<BookDto>> Create(
        [FromBody] CreateBookDto dto, CancellationToken ct)
    {
        var book = new Book { Title = dto.Title, AuthorId = dto.AuthorId };
        await _books.AddAsync(book, ct); // repository saves
        var created = BookDto.From(book);
        return CreatedAtAction(nameof(GetById),
            new { id = created.Id }, created); // 201 + Location
    }

    [Authorize(Policy = "BooksWrite")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(
        int id, [FromBody] UpdateBookDto dto, CancellationToken ct)
    {
        var book = new Book { Id = id, Title = dto.Title, AuthorId = dto.AuthorId };
        bool ok = await _books.UpdateAsync(book, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }

    [Authorize(Policy = "BooksWrite")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        bool ok = await _books.DeleteAsync(id, ct);
        return ok ? NoContent() : NotFound(); // 204 / 404
    }
}
