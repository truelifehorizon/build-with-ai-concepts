// Captive-dependency fix for genuine singleton/background work:
// inject IServiceScopeFactory and create a fresh scope per operation.
// Hand-reviewed, not compiled in CI yet.
using Microsoft.Extensions.DependencyInjection;

public class BookReportService(IServiceScopeFactory scopes)
{
    public async Task<BookDto?> GetAsync(int id, CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var books = scope.ServiceProvider.GetRequiredService<IBookRepository>();
        var book = await books.GetByIdAsync(id, ct);
        return book is null ? null : new BookDto(book.Id, book.Title, book.AuthorId);
    } // scope, repository and LibraryDbContext disposed here
}
