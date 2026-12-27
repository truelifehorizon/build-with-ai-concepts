// Architecture test — hand-reviewed, not compiled in CI yet.
// Package: NetArchTest.Rules
// One rule, one sentence: controllers never depend on the DbContext.
// They call IBookRepository instead. Try it red, then green:
// reference LibraryDbContext from BooksController and this fails
// naming the controller; remove it and the suite passes.
// Never fix a red test by weakening the assertion.
// Continuous integration runs dotnet test on every push (the CI/CD
// playlist owns that pipeline), so a broken rule fails before merge.
// Adjust the namespace strings to your project's real namespaces.
using NetArchTest.Rules;
using Xunit;

public class ArchitectureTests
{
    [Fact]
    public void Controllers_DoNotDependOnDbContext()
    {
        var result = Types.InAssembly(typeof(BooksController).Assembly)
            .That().ResideInNamespace("Library.Api.Controllers")
            .ShouldNot().HaveDependencyOn("Library.Data.LibraryDbContext")
            .GetResult();
        Assert.True(result.IsSuccessful,
            string.Join(", ", result.FailingTypeNames ?? []));
    }
}
