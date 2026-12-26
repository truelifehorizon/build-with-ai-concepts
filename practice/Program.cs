// Library API practice snippet (.NET) — hand-reviewed, not compiled in CI yet.
// Placeholders only: replace <TENANT_ID> and <API_CLIENT_ID> locally in
// appsettings.json (AzureAd section, Audience "api://library"). No client
// secret: validating incoming tokens needs none. Package: Microsoft.Identity.Web
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Identity.Web;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
// AddDbContext and AddScoped<IBookRepository, EfBookRepository>() lines
// from the ORM and Repository playlists sit beside these.
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddMicrosoftIdentityWebApi(
        builder.Configuration.GetSection("AzureAd"));
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("BooksRead", policy =>
        policy.RequireScope("books.read"));   // checks the scp claim
    options.AddPolicy("BooksWrite", policy =>
        policy.RequireScope("books.write"));  // checks the scp claim
    options.FallbackPolicy = new AuthorizationPolicyBuilder()
        .RequireAuthenticatedUser()
        .Build();
});

var app = builder.Build();
app.UseHttpsRedirection();
app.UseAuthentication();   // who are you?
app.UseAuthorization();    // are you allowed?
app.MapControllers();
app.Run();

// appsettings.json:
// {
//   "AzureAd": {
//     "Instance": "https://login.microsoftonline.com/",
//     "TenantId": "<TENANT_ID>",
//     "ClientId": "<API_CLIENT_ID>",
//     "Audience": "api://library"
//   }
// }
