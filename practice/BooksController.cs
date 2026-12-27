// BooksController.cs — library API search endpoint (.NET, hand-reviewed
// snippet, not compiled in CI yet).
// GET /api/books            -> 200 + full catalogue (blank search term)
// GET /api/books?title=dune -> 200 + matching BookDto list
// No matches                -> 200 [] (empty list is success, never 404)
// Canonical BookDto: Id / Title / AuthorId only. Create/update send
// Title (required, max 200) + AuthorId (>= 1), no Id.
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;

[ApiController]
[Route("api/[controller]")]
public class BooksController(IBookSearchRepository books) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IReadOnlyList<BookDto>>> Get(
        [FromQuery] string? title, CancellationToken cancellationToken)
    {
        var results = await books.SearchAsync(
            string.IsNullOrWhiteSpace(title) ? null : title.Trim(),
            cancellationToken);
        return Ok(results); // empty list serializes as 200 []
    }
}

public interface IBookSearchRepository
{
    Task<IReadOnlyList<BookDto>> SearchAsync(
        string? title, CancellationToken cancellationToken);
}

public record BookDto(int Id, string Title, int AuthorId);

public record CreateBookDto(
    [Required, MaxLength(200)] string Title,
    [Range(1, int.MaxValue)] int AuthorId);

public record UpdateBookDto(
    [Required, MaxLength(200)] string Title,
    [Range(1, int.MaxValue)] int AuthorId);
