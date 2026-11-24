
namespace backend.DTOs.Copies;

public class CreateCopyDto
{
    public Guid BookId { get; set; }

    public string InventoryCode { get; set; } = string.Empty;

    public DateOnly AcquisitionDate { get; set; }

    public string? Location { get; set; }
}
