// DotNet3 practice: advanced DI mechanics — hand-reviewed, not compiled in CI yet.
// Lifetimes and captive-dependency basics are taught in SOLID3; this file is
// the mechanics underneath: descriptors, duplicate registrations, disposal
// ownership, validation timing, IServiceProvider edges, keyed vs factory.
using System.Collections.Concurrent;
using Microsoft.Extensions.DependencyInjection;

// ---------------------------------------------------------------------------
// Program.cs registrations. Every line below becomes ONE service descriptor:
// service type + how to build it (implementation type, factory delegate, or
// ready instance) + lifetime (+ key, if keyed).
//
// var builder = WebApplication.CreateBuilder(args);
//
// // Development enables ValidateScopes + ValidateOnBuild by default.
// // Explicit form (any environment):
// builder.Host.UseDefaultServiceProvider(options =>
// {
//     options.ValidateScopes = true;   // scoped from root provider throws
//     options.ValidateOnBuild = true;  // wiring errors fail at build,
// });                                  // not at first activation
//
// builder.Services.AddDbContext<LibraryDbContext>(o =>
//     o.UseSqlServer(builder.Configuration
//         .GetConnectionString("Library")));   // scoped by default
// builder.Services.AddScoped<IBookRepository, EfBookRepository>();
// builder.Services.AddSingleton<BookCatalogCache>();
// builder.Services.AddTransient<BookSlugGenerator>();
// builder.Services.AddTransient<BookExportSession>(); // disposable transient
//
// // Keyed services (.NET 8+): fixed choice at injection time.
// builder.Services.AddKeyedScoped<IBookExporter, CsvBookExporter>("csv");
// builder.Services.AddKeyedScoped<IBookExporter, JsonBookExporter>("json");
// builder.Services.AddScoped<CsvReportService>();
//
// // Factory: runtime choice. Resolving inside a factory registration is a
// // legitimate edge use of IServiceProvider.
// builder.Services.AddScoped<Func<string, IBookExporter>>(sp =>
//     key => sp.GetRequiredKeyedService<IBookExporter>(key));
//
// Duplicate registration warning: adding a second
//   builder.Services.AddScoped<IBookRepository, CachedBookRepository>();
// after the EfBookRepository line silently replaces it for any constructor
// asking for ONE IBookRepository (last registration wins, no warning),
// while IEnumerable<IBookRepository> receives BOTH in registration order.
// ---------------------------------------------------------------------------

public class BookSlugGenerator
{
    public string Slug(string title) =>
        title.ToLowerInvariant().Replace(" ", "-");
} // lightweight, stateless: transient is fine

public class BookCatalogCache
{
    private readonly ConcurrentDictionary<int, BookDto> cache = new();

    public bool TryGet(int id, out BookDto? book) =>
        cache.TryGetValue(id, out book);

    public void Store(BookDto book) => cache[book.Id] = book;
} // shared state, deliberately thread-safe: singleton is fine

// Disposable transient: the resolving scope tracks every instance and
// disposes them all when the scope ends. Resolving one per item inside a
// long-lived scope piles them up in memory until that scope closes —
// transient describes creation frequency, not cleanup speed. Anything you
// create with `new`, or hand in as a ready instance, you dispose yourself.
public class BookExportSession : IDisposable
{
    private bool disposed;

    public void Write(BookDto book)
    {
        ObjectDisposedException.ThrowIf(disposed, this);
        // Write one exported row here.
    }

    public void Dispose() => disposed = true;
}

// A transient captured by a singleton is created once and held for the life
// of the application — it quietly becomes a singleton, and NO validation
// setting catches it, because transient is a legal dependency. Keep
// per-request state out of anything a singleton holds, or make the
// consumer scoped instead.

// IServiceProvider at a legitimate edge: a background job creates one scope
// per job, resolves inside it, and disposes the scope when the job ends.
// (Injecting IServiceProvider into a controller and calling
// GetRequiredService in actions is the service locator anti-pattern.)
public class LoanReminderWorker(IServiceScopeFactory scopes)
{
    public async Task RunJobAsync(CancellationToken ct)
    {
        using var scope = scopes.CreateScope();
        var books = scope.ServiceProvider
            .GetRequiredService<IBookRepository>();
        var all = await books.GetAllAsync(ct);
        // Send reminders for `all` here. The scope — and the scoped
        // repository and DbContext inside it — is disposed at job end.
        _ = all.Count;
    }
}

// Keyed services vs factories: one interface, several implementations.
public interface IBookExporter
{
    string Export(BookDto book);
}

public class CsvBookExporter : IBookExporter
{
    public string Export(BookDto book) =>
        $"{book.Id},{book.Title},{book.AuthorId}";
}

public class JsonBookExporter : IBookExporter
{
    public string Export(BookDto book) =>
        System.Text.Json.JsonSerializer.Serialize(book);
}

// Fixed choice: this service always exports CSV, decided where the
// dependency is injected.
public class CsvReportService(
    [FromKeyedServices("csv")] IBookExporter exporter)
{
    public string Report(BookDto book) => exporter.Export(book);
}

// Runtime choice: the format arrives with the request, so the factory
// decides then. An unknown key throws — never silently fall back.
public class ExportService(Func<string, IBookExporter> exporterFor)
{
    public string Export(BookDto book, string format) =>
        exporterFor(format).Export(book);
}

// Prove it in the console: print instance identities across two scopes.
// Transient changes every resolve, scoped is stable within a scope and new
// in the next, singleton never changes. Then resolving IBookRepository
// from the root provider throws, with ValidateScopes on:
//   InvalidOperationException: Cannot resolve scoped service
//   'IBookRepository' from root provider.
//
// using var scope1 = provider.CreateScope();
// var slug1 = scope1.ServiceProvider.GetRequiredService<BookSlugGenerator>();
// var repo1 = scope1.ServiceProvider.GetRequiredService<IBookRepository>();
// var repo2 = scope1.ServiceProvider.GetRequiredService<IBookRepository>();
// // slug: new each resolve; repo1 and repo2: same instance.
