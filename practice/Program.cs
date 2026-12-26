// Composition root snippet — hand-reviewed, not compiled in CI yet.
// Assumes LibraryDbContext (EF Core) and EfBookRepository exist in the project
// and a "Library" connection string is present in configuration.
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<LibraryDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Library")));
builder.Services.AddScoped<IBookRepository, EfBookRepository>();
builder.Services.AddScoped<BookReportService>(); // simplest captive-dependency fix

var app = builder.Build();
app.MapControllers();
app.Run();
