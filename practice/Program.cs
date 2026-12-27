// Library API practice snippet (.NET 11) — hand-reviewed, not compiled in CI yet.
// DotNet2: Program.cs in two phases. Register before Build, then order the
// middleware pipeline deliberately. Placeholders only: no real secrets.
// IBookRepository / EfBookRepository and the DbContext come from the
// Repository and ORM playlists; CORS and auth detail live in their own
// playlists and are only referenced here. Typed options are DotNet5;
// the Configure call below is the pointer shown in the video.
var builder = WebApplication.CreateBuilder(args);

// ---- Builder phase: what exists (registration list) ----
builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddScoped<IBookRepository, EfBookRepository>();
builder.Services.AddHealthChecks();

// CORS and authentication services are registered here in a real app
// (AddCors / AddAuthentication); registering alone puts nothing in the
// pipeline, the matching Use calls below do that.
builder.Services.Configure<LibraryOptions>(
    builder.Configuration.GetSection("Library"));

var app = builder.Build();

// ---- App phase: what happens to each request, in written order ----
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("LibraryWeb");
app.UseAuthentication();   // who are you?
app.UseAuthorization();    // are you allowed? Needs the identity first.
app.MapControllers();
app.MapHealthChecks("/health"); // 200 Healthy while the process is up;
                                // proves the process, not the database
app.Run();

public class LibraryOptions
{
    public int PageSize { get; set; } = 20;
}
