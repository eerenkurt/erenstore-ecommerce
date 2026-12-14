using Entities.Enums;

namespace Entities.Models;

public class Product : BaseModel
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }
    public bool IsActive { get; set; } = true;

    // yorumlardan hesaplanır; ürün listesinde her seferinde yorumları saymamak için burada tutulur
    public double RatingAverage { get; set; }
    public int RatingCount { get; set; }

    public int SellerId { get; set; }
    public Seller Seller { get; set; } = null!;

    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;

    public ICollection<ProductImage> Images { get; set; } = new List<ProductImage>();
    public ICollection<Tag> Tags { get; set; } = new List<Tag>();

    // Seller ve Seller.User yüklenmiş olmalı
    public bool IsOnSale() =>
        !IsDeleted && IsActive && Seller.Status == SellerStatus.Approved && Seller.User.IsActive;
}
