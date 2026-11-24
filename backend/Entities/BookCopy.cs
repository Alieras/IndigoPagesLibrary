
namespace backend.Entities;

public class BookCopy
{
    public Guid Id { get; set; }

    public Guid BookId { get; set; }

    public string InventoryCode { get; set; } = string.Empty;

    public string Status { get; set; } = "Available";

    public DateOnly AcquisitionDate { get; set; }

    public string? Location { get; set; }

    public DateTimeOffset CreatedAt { get; set; }

    public DateTimeOffset UpdatedAt { get; set; }
}
