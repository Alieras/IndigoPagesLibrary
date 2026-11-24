
namespace backend.DTOs.Copies;

public class CopyResponseDto
{
    public Guid Id { get; set; }

    public Guid BookId { get; set; }

    public string InventoryCode { get; set; } = string.Empty;

    public string Status { get; set; } = string.Empty;

    public DateOnly AcquisitionDate { get; set; }

    public string? Location { get; set; }

    public string BookTitle { get; set; } = string.Empty;
}
