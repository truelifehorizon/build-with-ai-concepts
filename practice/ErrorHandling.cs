// DotNet4 practice: error handling + logging — hand-reviewed, not compiled
// in CI yet. Expected failures (400 invalid input, 404 missing book) return
// deliberately; unexpected failures bubble to ONE handler. Clients get
// problem details (RFC 9457, application/problem+json); the server log
// gets the full exception. Generic outside, detailed inside.
using Microsoft.Extensions.Logging;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

// ---------------------------------------------------------------------------
// Program.cs wiring, in pipeline order. Middleware only protects what is
// registered after it.
//
// builder.Services.AddProblemDetails(options =>
//     options.CustomizeProblemDetails = context =>
//     {
//         var http = context.HttpContext;
//         context.ProblemDetails.Instance ??= http.Request.Path;
//         context.ProblemDetails.Extensions["traceId"] =
//             http.TraceIdentifier;
//     });
// builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
// builder.Services.AddHealthChecks()
//     .AddDbContextCheck<LibraryDbContext>(); // a REAL dependency check
//     // (package: Microsoft.Extensions.Diagnostics.HealthChecks.EntityFrameworkCore)
// builder.Services.AddControllers();
// // ... AddDbContext, AddScoped<IBookRepository, EfBookRepository>, etc.
//
// var app = builder.Build();
//
// app.UseMiddleware<CorrelationIdMiddleware>(); // 1: scope opens first
// app.UseExceptionHandler();                    // 2: early, catches rest
// app.UseStatusCodePages();                     // 3: bare statuses get
//                                               //    problem details too
// app.MapControllers();                         // 4: actions run last
// app.MapHealthChecks("/health");
//
// Health checks, honestly: AddHealthChecks() with NO dependency check
// always returns 200 (alive, proving nothing). With a real check such as
// AddDbContextCheck, a failing dependency returns 503 Unhealthy, which is
// what a host needs to stop sending traffic. Keep detailed health output
// private; the default response is just the status word.
// ---------------------------------------------------------------------------

// The one handler for unexpected failures: log the full exception once at
// Error, answer with a generic 500 problem details body. Returning true
// means handled; returning false would pass the exception on. No stack
// trace, SQL, connection string or file path ever reaches the client, and
// CustomizeProblemDetails still stamps instance + traceId on this body.
public class GlobalExceptionHandler(
    ILogger<GlobalExceptionHandler> log,
    IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext http, Exception ex, CancellationToken ct)
    {
        log.LogError(ex, "Unhandled {Method} {Path}",
            http.Request.Method, http.Request.Path);
        http.Response.StatusCode = 500;
        var problem = new ProblemDetails { Status = 500,
            Title = "Unexpected error" };
        return await problems.TryWriteAsync(new()
        {
            HttpContext = http,
            ProblemDetails = problem,
        });
    }
}

// Correlation: keep three identifiers distinct.
//  - Client X-Correlation-Id header: untrusted input. Accept only short,
//    safe values; replace anything huge or hostile, never log it verbatim.
//  - HttpContext.TraceIdentifier: the framework's per-request id. This is
//    the traceId extension published in every problem details body.
//  - Activity.Current: distributed tracing id, propagated between services.
// The middleware runs first so the exception handler logs inside the scope,
// and one search by CorrelationId returns the whole request in order.
public class CorrelationIdMiddleware(
    RequestDelegate next,
    ILogger<CorrelationIdMiddleware> log)
{
    public async Task InvokeAsync(HttpContext http)
    {
        var id = http.Request.Headers["X-Correlation-Id"].FirstOrDefault();
        if (!IsSafe(id)) id = Guid.NewGuid().ToString("N");

        http.Items["CorrelationId"] = id;
        http.Response.Headers["X-Correlation-Id"] = id;

        using (log.BeginScope(new Dictionary<string, object>
        {
            ["CorrelationId"] = id,
        }))
        {
            await next(http);
        }
    }

    private static bool IsSafe(string? id) =>
        !string.IsNullOrWhiteSpace(id)
        && id.Length <= 64
        && id.All(c => char.IsLetterOrDigit(c) || c is '-' or '_');
}

// Structured logging rules used across this branch:
//  - Message templates with named PascalCase properties ({BookId},
//    {CorrelationId}); values passed as arguments; templates constant.
//    Never string interpolation: log.LogInformation($"Book {id} failed")
//    bakes the value into text and leaves nothing searchable.
//  - Level = who must act: Trace/Debug local diagnosis, Information
//    milestones (including an expected 404), Warning handled-but-odd,
//    Error a failed request, Critical the app itself in trouble.
//    Production typically runs Information and above. If everything is
//    Error, nothing is.
//  - HARD RULE: never log secrets or personally identifiable information.
//    No passwords, tokens, Authorization headers, connection strings,
//    full request bodies, borrower email or home address. Log identifiers
//    and outcomes (BookId yes, payload no) and redact before logging,
//    not after a leak. Logs get copied and kept; anything in them spreads.
//  - Search by property: BookId = 999 finds every event about that book;
//    traceId from a 500 body finds that exact request, start to finish.
