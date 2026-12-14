using Entities.Enums;

namespace Entities.Models;

public class Seller : BaseModel
{
    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public string StoreName { get; set; } = string.Empty;
    public string TaxNumber { get; set; } = string.Empty;
    public string TaxOffice { get; set; } = string.Empty;
    public string ContactEmail { get; set; } = string.Empty;
    public string ContactPhone { get; set; } = string.Empty;

    // mağaza sayfasında herkese görünen destek hattı
    public string? SupportLine { get; set; }

    public SellerStatus Status { get; set; } = SellerStatus.Pending;

    public ICollection<Product> Products { get; set; } = new List<Product>();
}
