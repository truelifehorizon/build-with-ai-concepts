// ALTERNATIVE to DataAnnotations — choose ONE system per DTO, never
// both on the same fields (duplicated rules drift and disagree).
// Use this when a rule needs the database: the author must exist.
// If you adopt it, remove the attributes from CreateBookDto.
//
// Packages: FluentValidation
//           FluentValidation.DependencyInjectionExtensions
//
// Program.cs registration:
//   builder.Services.AddValidatorsFromAssemblyContaining<
//       CreateBookDtoValidator>();
//
// Controller wiring (inject IValidator<CreateBookDto>, validate first,
// group errors, return the SAME ValidationProblemDetails shape as the
// automatic 400 so clients see no change):
//   var result = await _validator.ValidateAsync(dto, ct);
//   if (!result.IsValid)
//       return ValidationProblem(
//           ValidationResults.ToProblemDetails(result));
//
// Hand-reviewed snippet, not compiled in CI yet.
using FluentValidation;
using FluentValidation.Results;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

public class Author
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
}

public class LibraryDbContext : DbContext
{
    public LibraryDbContext(DbContextOptions<LibraryDbContext> options)
        : base(options) { }

    public DbSet<Book> Books => Set<Book>();
    public DbSet<Author> Authors => Set<Author>();
}

public class CreateBookDtoValidator : AbstractValidator<CreateBookDto>
{
    public CreateBookDtoValidator(LibraryDbContext db)
    {
        RuleFor(x => x.Title)
            .NotEmpty().MaximumLength(200);
        RuleFor(x => x.AuthorId)
            .GreaterThanOrEqualTo(1)
            .MustAsync((id, ct) => db.Authors
                .AnyAsync(a => a.Id == id, ct))
            .When(x => x.AuthorId >= 1) // no pointless query for 0
            .WithMessage("Author {PropertyValue} does not exist.");
    }
}

public static class ValidationResults
{
    // Group FluentValidation errors by property name into the same
    // ValidationProblemDetails shape the automatic 400 produces:
    // type, title, status 400, errors keyed by field name.
    public static ValidationProblemDetails ToProblemDetails(
        ValidationResult result)
    {
        var errors = result.Errors
            .GroupBy(e => e.PropertyName)
            .ToDictionary(
                g => g.Key,
                g => g.Select(e => e.ErrorMessage).ToArray());
        return new ValidationProblemDetails(errors)
        {
            Type = "https://tools.ietf.org/html/rfc9110#section-15.5.1",
            Title = "One or more validation errors occurred.",
            Status = StatusCodes.Status400BadRequest
        };
    }
}
