namespace Application.DTOs;

public class ProductDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Stock { get; set; }

    public double RatingAverage { get; set; }
    public int RatingCount { get; set; }

    public int SellerId { get; set; }
    public string StoreName { get; set; } = string.Empty;

    public int CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;

    // ilk görsel ürün kartında kullanılır
    public List<string> ImageUrls { get; set; } = [];
    public List<string> Tags { get; set; } = [];
}
