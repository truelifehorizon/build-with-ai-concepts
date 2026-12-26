// Program.cs — JWT validation for the library API (placeholders only).
// Packages: Microsoft.AspNetCore.Authentication.JwtBearer.
// Replace the authority with your issuer (for Entra ID it includes your
// tenant). Security 3 wires this to a real app registration.
using Microsoft.AspNetCore.Authentication.JwtBearer;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddScoped<IBookRepository, EfBookRepository>();

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = "https://login.example.com/";
        options.Audience = "api://library";
        options.MapInboundClaims = false; // keep "scp" as "scp"
        options.TokenValidationParameters = new()
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidAlgorithms = ["RS256"], // never "none", no confusion
            ClockSkew = TimeSpan.FromMinutes(2)
        };
    });

builder.Services.AddAuthorizationBuilder()
    .AddPolicy("books.read", policy => policy
        .RequireAuthenticatedUser()
        .RequireAssertion(ctx =>
            (ctx.User.FindFirst("scp")?.Value ?? "")
                .Split(' ').Contains("books.read")));

var app = builder.Build();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();
