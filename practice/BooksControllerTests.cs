// xUnit practice snippet — hand-reviewed, not compiled in CI yet.
// Fake repository: same canonical contract, in-memory list.
public class FakeBookRepository : IBookRepository
{
    public List<Book> Books { get; } = new()
    {
        new Book { Id = 42, Title = "Dune", AuthorId = 7 }
    };

    public Task<List<Book>> GetAllAsync(CancellationToken ct = default) =>
        Task.FromResult(Books.OrderBy(b => b.Title).ToList());

    public Task<Book?> GetByIdAsync(int id, CancellationToken ct = default) =>
        Task.FromResult(Books.FirstOrDefault(b => b.Id == id));

    public Task AddAsync(Book book, CancellationToken ct = default)
    {
        book.Id = Books.Count == 0 ? 1 : Books.Max(b => b.Id) + 1;
        Books.Add(book);
        return Task.CompletedTask;
    }

    public Task<bool> UpdateAsync(Book book, CancellationToken ct = default)
    {
        var existing = Books.FirstOrDefault(b => b.Id == book.Id);
        if (existing is null) return Task.FromResult(false);
        existing.Title = book.Title;
        existing.AuthorId = book.AuthorId;
        return Task.FromResult(true);
    }

    public Task<bool> DeleteAsync(int id, CancellationToken ct = default)
    {
        var existing = Books.FirstOrDefault(b => b.Id == id);
        if (existing is null) return Task.FromResult(false);
        Books.Remove(existing);
        return Task.FromResult(true);
    }
}

public class BooksControllerTests
{
    private static BooksController Make(FakeBookRepository fake) =>
        new(fake);

    [Fact] // 200
    public async Task GetById_Found_Returns200()
    {
        var result = await Make(new FakeBookRepository())
            .GetById(42, CancellationToken.None);
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Equal(200, ok.StatusCode);
    }

    [Fact] // 404
    public async Task GetById_Missing_Returns404()
    {
        var result = await Make(new FakeBookRepository())
            .GetById(99, CancellationToken.None);
        var notFound = Assert.IsType<NotFoundObjectResult>(result.Result);
        Assert.Equal(404, notFound.StatusCode);
    }

    [Fact] // empty list 200 []
    public async Task GetAll_Empty_Returns200Empty()
    {
        var fake = new FakeBookRepository();
        fake.Books.Clear();
        var result = await Make(fake).GetAll(CancellationToken.None);
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Empty(Assert.IsType<List<BookDto>>(ok.Value));
    }

    [Fact] // 201 + Location values
    public async Task Create_Valid_Returns201()
    {
        var result = await Make(new FakeBookRepository()).Create(
            new CreateBookDto { Title = "Dune", AuthorId = 7 },
            CancellationToken.None);
        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(201, created.StatusCode);
        Assert.Equal(nameof(BooksController.GetById), created.ActionName);
    }

    [Fact] // 204 update, 204 delete, 404 delete again
    public async Task UpdateDelete_Statuses()
    {
        var controller = Make(new FakeBookRepository());
        var updated = await controller.Update(42,
            new UpdateBookDto { Title = "Dune Messiah", AuthorId = 7 },
            CancellationToken.None);
        Assert.IsType<NoContentResult>(updated);
        Assert.IsType<NoContentResult>(
            await controller.Delete(42, CancellationToken.None));
        Assert.IsType<NotFoundResult>(
            await controller.Delete(42, CancellationToken.None));
    }
}

// Integration test (real pipeline): proves automatic 400. Needs
// Microsoft.AspNetCore.Mvc.Testing, `public partial class Program`
// in the API project, and IBookRepository replaced with the fake via
// ConfigureTestServices. See pack prompt CTRL3-P8 for setup.
//   var client = factory.CreateClient();
//   var response = await client.PostAsJsonAsync("/api/books",
//       new { authorId = 7 }); // title missing
//   Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
//   Assert.Contains("Title", await response.Content.ReadAsStringAsync());
