// Fake repository: a working lightweight implementation of the full
// canonical IBookRepository contract (all five methods,
// CancellationToken everywhere). Prefer a fake for repositories:
// tests assert real behaviour and survive refactors. Mock only when
// the side effect itself is the behaviour (e.g. a notifier).
// Hand-reviewed snippet, not compiled in CI yet.
public class FakeBookRepository : IBookRepository
{
    public Dictionary<int, Book> Books { get; } = new()
    {
        [42] = new Book { Id = 42, Title = "Dune", AuthorId = 7 }
    };

    public Task<List<Book>> GetAllAsync(CancellationToken ct = default) =>
        Task.FromResult(Books.Values.OrderBy(b => b.Title).ToList());

    public Task<Book?> GetByIdAsync(int id, CancellationToken ct = default) =>
        Task.FromResult(Books.GetValueOrDefault(id));

    public Task AddAsync(Book book, CancellationToken ct = default)
    {
        book.Id = Books.Keys.DefaultIfEmpty(0).Max() + 1;
        Books[book.Id] = book;
        return Task.CompletedTask;
    }

    public Task<bool> UpdateAsync(Book book, CancellationToken ct = default)
    {
        if (!Books.ContainsKey(book.Id))
            return Task.FromResult(false); // false = missing
        Books[book.Id] = book;
        return Task.FromResult(true);
    }

    public Task<bool> DeleteAsync(int id, CancellationToken ct = default) =>
        Task.FromResult(Books.Remove(id)); // false = missing
}
