// Library API practice snippet (.NET 11) — hand-reviewed, not compiled in CI yet.
// DotNet1: async all the way. Canonical contract: Book/BookDto(Id, Title,
// AuthorId), separate CreateBookDto/UpdateBookDto (Title required, max 200,
// AuthorId >= 1, no Id), IBookRepository with CancellationToken everywhere,
// Task<bool> update/delete (false = missing), repository owns SaveChanges,
// AsNoTracking reads ordered by Title. The entity never leaves the API.
using System.ComponentModel.DataAnnotations;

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

// Every method returns Task (awaitable, exceptions visible at the await),
// takes the caller's CancellationToken, and is named with the Async suffix.
// No SaveChangesAsync here: the repository owns saving.
public interface IBookRepository
{
    Task<List<Book>> GetAllAsync(CancellationToken ct = default);
    Task<Book?> GetByIdAsync(int id, CancellationToken ct = default);
    Task AddAsync(Book book, CancellationToken ct = default);
    Task<bool> UpdateAsync(Book book, CancellationToken ct = default);
    Task<bool> DeleteAsync(int id, CancellationToken ct = default);
}
