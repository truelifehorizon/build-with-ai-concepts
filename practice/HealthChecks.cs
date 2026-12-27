// Program.cs excerpt — /health checks a real dependency.
// BookDto contract is unchanged: id, title, authorId only;
// create/update send title + authorId, no id.
// Package: Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore
using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

builder.Services.AddHealthChecks()
    .AddDbContextCheck<BooksDbContext>("database");

var app = builder.Build();

app.MapHealthChecks("/health", new HealthCheckOptions
{
    // Status names only — never connection details.
    ResponseWriter = async (context, report) =>
    {
        context.Response.ContentType = "application/json";
        context.Response.StatusCode =
            report.Status == HealthStatus.Healthy ? 200 : 503;
        await context.Response.WriteAsync(JsonSerializer.Serialize(new
        {
            status = report.Status.ToString(),
            checks = report.Entries.ToDictionary(
                e => e.Key, e => e.Value.Status.ToString()),
        }));
    },
});

public record BookDto(int Id, string Title, int AuthorId);
public record CreateBookDto(string Title, int AuthorId);
public record UpdateBookDto(string Title, int AuthorId);
