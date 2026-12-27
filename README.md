# Program.cs Explained: Builder, Middleware and Config — Build with AI: Concepts

Playlist: **dotnet** · Branch: `dotnet/dotnet2-program-cs-explained`

Watch the video, predict first, try the prompts below with your AI tool,
compare with `practice/` and the worked example, then verify.

## Copy-paste AI prompts

### DotNet2-P0 · Predict the order bug (shown and spoken in the video)
```text
Predict first: in Program.cs for my library API, the authorization middleware sits above the authentication middleware, and CORS is registered as a service but its middleware call is missing. A get request to slash api slash books needs a signed-in user. One, what fails and why? Two, rewrite the app phase in the correct order. Three, where should the database connection string live in Development and in Production? Explain step by step, placeholders only, no real secrets.
```

### DotNet2-P1 · Explain my Program.cs in two phases
```text
Explain this Program.cs for a library API, meaning an Application Programming Interface, with a get request to slash api slash books, to a beginner. I will paste it with placeholders only, and if you see anything that looks like a real secret, stop and tell me to remove and rotate it. Split your answer into the builder phase, listing every builder.Services registration and what it adds, then the app phase, listing every app.Use call in order and what happens to a request at each step, then where MapControllers and Run sit. Flag anything registered but never used in the pipeline, or used but never registered. Do not rewrite code until I approve.
```

### DotNet2-P2 · Layer my configuration
```text
Design configuration for a library API with these settings: Library:PageSize, which is not secret, ConnectionStrings:LibraryDb, which contains a password, and a third-party API key. Show exactly what goes in appsettings.json with placeholders only, what goes in the Development and Production appsettings files, the dotnet user-secrets commands for Development including the UserSecretsId the project file needs, and the environment variable names for Production, remembering a double underscore replaces the colon, so the page size becomes Library__PageSize. Explain which source wins when the same key exists in appsettings.json and as an environment variable. Never ask me for a real secret value.
```

### DotNet2-P3 · Debug works locally, fails in Production
```text
Help me debug an ASP.NET Core library API that works locally but fails in Production with a missing connection string. Placeholders only, and do not ask for real values. Walk me through one check at a time: the ASPNETCORE_ENVIRONMENT value and the Production default when it is unset, which appsettings file that selects, why user secrets and launchSettings.json do not apply in Production, whether ConnectionStrings__LibraryDb is set as an environment variable, and how to fail fast at startup when a required value is missing. Wait for my answer after each check.
```

### DotNet2-P4 · Audit Program.cs and appsettings
```text
Audit this Program.cs and appsettings.json for a library API, placeholders only. Check that every service is registered before Build and every middleware call comes after it, that the pipeline order is exception handler, HTTPS redirection, CORS, authentication, authorization, then MapControllers, that the health endpoint is mapped if health checks are registered, and that no secret-shaped value sits in a committed file. The canonical book shapes are BookDto with Id, Title and AuthorId, and CreateBookDto and UpdateBookDto with a required Title of at most 200 characters, AuthorId of at least 1, and no Id. List findings as line, problem, why it matters, exact fix. Do not rewrite code until I approve.
```

### DotNet2-P5 · Quiz me: order, layers, secrets
```text
Quiz me on Program.cs, middleware and configuration, one question at a time, and wait for my answer before revealing the correct one. Use a library API, a get request to slash api slash books, and placeholders only. Cover builder phase versus app phase, registering a service versus adding its middleware, why authentication comes before authorization, request-in and response-out middleware order, the configuration sources in override order, Library:PageSize versus Library__PageSize, Development versus Production settings, and where a secret lives in each environment. Score me at the end and re-ask anything I missed.
```

## Worked example

Correct app phase (register first, then order the pipeline):

```csharp
var app = builder.Build();
app.UseExceptionHandler();
app.UseHttpsRedirection();
app.UseCors("LibraryWeb");
app.UseAuthentication();   // who are you?
app.UseAuthorization();    // are you allowed?
app.MapControllers();
app.MapHealthChecks("/health");
app.Run();
```

Configuration layering: `appsettings.json` sets `Library:PageSize` to 20.
Setting the environment variable `Library__PageSize` to 50 wins, because
environment variables load after appsettings files, with a double underscore
standing in for the colon. The connection string is a placeholder in git,
a user secret in Development (which needs the `UserSecretsId` that
`dotnet user-secrets init` writes into the project file), and an environment
variable or platform secret store value in Production. Placeholders only in
this branch: no real secrets anywhere.
