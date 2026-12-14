namespace Application.DTOs;

public class CartItemDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string? ImageUrl { get; set; }
    public int Quantity { get; set; }
    public decimal UnitPrice { get; set; }
    public decimal LineTotal { get; set; }
    public int Stock { get; set; }

    // ürün satıştan kalktıysa ya da stok yetmiyorsa false; ödeme adımı bunu engeller
    public bool IsAvailable { get; set; }
}
