// xUnit unit tests — hand-reviewed, not compiled in CI yet.
// Arrange, act, assert. Await every call, never block on .Result
// (it can deadlock and hides the real exception). No web server, no
// database, no network: that is why these are fast and precise.
// What unit tests CANNOT prove: routing, JSON shape, dependency
// injection wiring, and the automatic 400 for invalid input. That is
// pipeline behaviour — see BooksApiTests.cs.
using Microsoft.AspNetCore.Mvc;
using Xunit;

public class BooksControllerTests
{
    [Fact] // 200 with the DTO itself, not just the status
    public async Task GetById_Found_Returns200()
    {
        var controller = new BooksController(new FakeBookRepository());
        var result = await controller.GetById(42, CancellationToken.None);
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Equal(200, ok.StatusCode);
        var dto = Assert.IsType<BookDto>(ok.Value);
        Assert.Equal(42, dto.Id);
        Assert.Equal("Dune", dto.Title);
        Assert.Equal(7, dto.AuthorId);
    }

    [Fact] // 404
    public async Task GetById_Missing_Returns404()
    {
        var controller = new BooksController(new FakeBookRepository());
        var result = await controller.GetById(99, CancellationToken.None);
        var notFound = Assert.IsType<NotFoundObjectResult>(result.Result);
        Assert.Equal(404, notFound.StatusCode);
    }

    [Fact] // empty list is 200 [], never 404
    public async Task GetAll_Empty_Returns200Empty()
    {
        var fake = new FakeBookRepository();
        fake.Books.Clear();
        var controller = new BooksController(fake);
        var result = await controller.GetAll(CancellationToken.None);
        var ok = Assert.IsType<OkObjectResult>(result.Result);
        Assert.Empty(Assert.IsType<List<BookDto>>(ok.Value));
    }

    [Fact] // 201, and the fake really stored the book
    public async Task Create_Valid_Returns201()
    {
        var fake = new FakeBookRepository();
        var controller = new BooksController(fake);
        var result = await controller.Create(
            new CreateBookDto { Title = "Dune Messiah", AuthorId = 7 },
            CancellationToken.None);
        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        Assert.Equal(201, created.StatusCode);
        Assert.Equal(2, fake.Books.Count);
    }
}
