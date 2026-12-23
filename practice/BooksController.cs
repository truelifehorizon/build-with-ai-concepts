// Library API practice snippet (.NET 11) — hand-reviewed, not compiled in CI yet.
using Microsoft.AspNetCore.Mvc;
[ApiController][Route("api/[controller]")]
public class BooksController : ControllerBase {
  [HttpGet("{id:int}")] public async Task<IActionResult> GetOne(int id) {
    var book = await Task.FromResult<BookDto?>(null); // replace with repository call
    return book is null ? NotFound() : Ok(book); }
}
public record BookDto(int Id, string Title, string Author, string Genre);
