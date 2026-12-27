// xUnit integration tests — hand-reviewed, not compiled in CI yet.
// Packages: Microsoft.AspNetCore.Mvc.Testing, Microsoft.EntityFrameworkCore.Sqlite
// The API project needs `public partial class Program { }` at the end
// of Program.cs (top-level statements hide Program otherwise).
//
// SQLite shared-connection trap: an in-memory SQLite database lives
// inside ONE connection. Open one shared connection, pass it to every
// DbContext, create the schema, seed, and keep it alive for the whole
// test run. A new connection means a new empty database; closing the
// last one makes everything vanish.
//
// Do not use the EF Core in-memory provider here: it is not relational
// and can hide translation and constraint bugs production would catch.
//
// Anonymous GET gives 200 in this app (no [Authorize] taught here).
// A secured app would give 401 and the test would send a token.
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Xunit;

public static class TestDb
{
    // One shared open connection for the whole test run.
    public static readonly SqliteConnection Connection =
        new("Data Source=:memory:");

    static TestDb()
    {
        Connection.Open();
        var options = new DbContextOptionsBuilder<LibraryDbContext>()
            .UseSqlite(Connection).Options;
        using var db = new LibraryDbContext(options);
        db.Database.EnsureCreated();
        db.Books.Add(new Book { Id = 42, Title = "Dune", AuthorId = 7 });
        db.SaveChanges();
    }
}

public class BooksApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder) =>
        builder.ConfigureTestServices(services =>
        {
            // Swap the real DbContext registration for the test one.
            services.RemoveAll<DbContextOptions<LibraryDbContext>>();
            services.AddDbContext<LibraryDbContext>(
                o => o.UseSqlite(TestDb.Connection));
        });
}

public class BooksApiTests : IClassFixture<BooksApiFactory>
{
    private readonly HttpClient _client;

    public BooksApiTests(BooksApiFactory factory) =>
        _client = factory.CreateClient();

    [Fact] // 200 over real HTTP, JSON field names asserted
    public async Task GetBook42_Returns200()
    {
        var dto = await _client.GetFromJsonAsync<BookDto>("/api/books/42");
        Assert.NotNull(dto);
        Assert.Equal("Dune", dto!.Title);
        Assert.Equal(7, dto.AuthorId);
    }

    [Fact] // 404 over real HTTP
    public async Task GetBook99_Returns404()
    {
        var response = await _client.GetAsync("/api/books/99");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact] // automatic 400: pipeline behaviour, integration only
    public async Task PostInvalid_Returns400()
    {
        var response = await _client.PostAsJsonAsync(
            "/api/books", new { title = "", authorId = 0 });
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        Assert.Contains("Title", body);
        Assert.Contains("AuthorId", body);
    }
}
