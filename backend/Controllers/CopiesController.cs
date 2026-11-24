using backend.Entities;
using backend.Data;
using backend.DTOs.Copies;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CopiesController : ControllerBase
{
    private readonly LibraryDbContext _context;

    public CopiesController(LibraryDbContext context)
    {
        _context = context;
    }

    // ============================================================
    // GET: api/copies
    // ============================================================

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CopyResponseDto>>> GetCopies()
    {
        var copies = await _context.BookCopies
            .AsNoTracking()
            .OrderBy(copy => copy.InventoryCode)
            .Select(copy => new CopyResponseDto
            {
                Id = copy.Id,
                BookId = copy.BookId,
                InventoryCode = copy.InventoryCode,
                Status = copy.Status,
                AcquisitionDate = copy.AcquisitionDate,
                Location = copy.Location,

                BookTitle = _context.Books
                    .Where(book => book.Id == copy.BookId)
                    .Select(book => book.Title)
                    .FirstOrDefault() ?? string.Empty
            })
            .ToListAsync();

        return Ok(copies);
    }

    // ============================================================
    // GET: api/copies/book/{bookId}
    // ============================================================

    [HttpGet("book/{bookId:guid}")]
    public async Task<ActionResult<IEnumerable<CopyResponseDto>>> GetCopiesByBook(
        Guid bookId)
    {
        var bookExists = await _context.Books
            .AnyAsync(book => book.Id == bookId);

        if (!bookExists)
        {
            return NotFound(new
            {
                message = "No se encontró el libro solicitado."
            });
        }

        var copies = await _context.BookCopies
            .AsNoTracking()
            .Where(copy => copy.BookId == bookId)
            .OrderBy(copy => copy.InventoryCode)
            .Select(copy => new CopyResponseDto
            {
                Id = copy.Id,
                BookId = copy.BookId,
                InventoryCode = copy.InventoryCode,
                Status = copy.Status,
                AcquisitionDate = copy.AcquisitionDate,
                Location = copy.Location,

                BookTitle = _context.Books
                    .Where(book => book.Id == copy.BookId)
                    .Select(book => book.Title)
                    .FirstOrDefault() ?? string.Empty
            })
            .ToListAsync();

        return Ok(copies);
    }


    // ============================================================
    // POST: api/copies
    // ============================================================

    [HttpPost]
    public async Task<ActionResult<CopyResponseDto>> CreateCopy(
        CreateCopyDto dto)
    {
        // --------------------------------------------------------
        // Validar código de inventario
        // --------------------------------------------------------

        var inventoryCode = dto.InventoryCode.Trim();

        if (string.IsNullOrWhiteSpace(inventoryCode))
        {
            return BadRequest(new
            {
                message = "El código de inventario es obligatorio."
            });
        }

        // --------------------------------------------------------
        // Comprobar que el libro exista
        // --------------------------------------------------------

        var book = await _context.Books
            .AsNoTracking()
            .FirstOrDefaultAsync(book => book.Id == dto.BookId);

        if (book is null)
        {
            return NotFound(new
            {
                message = "No se encontró el libro seleccionado."
            });
        }

        // --------------------------------------------------------
        // Comprobar código duplicado
        // --------------------------------------------------------

        var codeExists = await _context.BookCopies
            .AnyAsync(copy => copy.InventoryCode == inventoryCode);

        if (codeExists)
        {
            return Conflict(new
            {
                message = "Ya existe una copia con ese código de inventario."
            });
        }

        // --------------------------------------------------------
        // Validar fecha de adquisición
        // --------------------------------------------------------

        if (dto.AcquisitionDate == default ||
            dto.AcquisitionDate > DateOnly.FromDateTime(DateTime.UtcNow))
        {
            return BadRequest(new
            {
                message = "La fecha de adquisición no es válida."
            });
        }

        // --------------------------------------------------------
        // Crear copia
        // --------------------------------------------------------

        var now = DateTimeOffset.UtcNow;

        var copy = new BookCopy
        {
            Id = Guid.NewGuid(),
            BookId = dto.BookId,
            InventoryCode = inventoryCode,
            Status = "Available",
            AcquisitionDate = dto.AcquisitionDate,
            Location = string.IsNullOrWhiteSpace(dto.Location)
                ? null
                : dto.Location.Trim(),
            CreatedAt = now,
            UpdatedAt = now
        };

        _context.BookCopies.Add(copy);

        await _context.SaveChangesAsync();

        // --------------------------------------------------------
        // Preparar respuesta
        // --------------------------------------------------------

        var response = new CopyResponseDto
        {
            Id = copy.Id,
            BookId = copy.BookId,
            InventoryCode = copy.InventoryCode,
            Status = copy.Status,
            AcquisitionDate = copy.AcquisitionDate,
            Location = copy.Location,
            BookTitle = book.Title
        };

        return CreatedAtAction(
            nameof(GetCopiesByBook),
            new { bookId = copy.BookId },
            response);
    }

}
