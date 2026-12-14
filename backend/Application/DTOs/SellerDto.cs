using Entities.Enums;

namespace Application.DTOs;

// satıcının kendisi ve admin görür; vergi ve iletişim bilgisi içerir
public class SellerDto
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string OwnerName { get; set; } = string.Empty;
    public string OwnerEmail { get; set; } = string.Empty;
    public string StoreName { get; set; } = string.Empty;
    public string TaxNumber { get; set; } = string.Empty;
    public string TaxOffice { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;
    public string? SupportLine { get; set; }
    public SellerStatus Status { get; set; }
    public DateTime CreatedDate { get; set; }
}
